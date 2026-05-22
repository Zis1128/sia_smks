<?php

namespace App\Services;

use App\Models\FingerspotDevice;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FingerspotService
{
    private string $baseUrl;

    public function __construct()
    {
        $this->baseUrl = config('services.fingerspot.url', 'https://developer.fingerspot.io');
    }

    /**
     * Cek koneksi device via API fingerspot.io
     */
   public function checkConnection(FingerspotDevice $device): array
{
    try {
        // Pakai get_attlog dengan range sempit sebagai "ping"
        $response = Http::timeout(10)
            ->withHeaders([
                'Authorization' => 'Bearer ' . $device->api_token,
                'Content-Type'  => 'application/json',
                'Accept'        => 'application/json',
            ])
            ->post("{$this->baseUrl}/api/get_attlog", [
                'trans_id'   => (string) $device->id,
                'cloud_id'   => $device->device_sn,
                'start_date' => now()->format('Y-m-d') . ' 00:00:00',
                'end_date'   => now()->format('Y-m-d') . ' 00:00:01',
            ]);

        if ($response->successful()) {
            $json = $response->json();

            // success true/false dari API — kedua-duanya berarti device terjangkau
            $device->update(['status' => 'online']);
            return [
                'status'  => 'online',
                'message' => 'Device terhubung.',
                'data'    => $json,
            ];
        }

        $device->update(['status' => 'error']);
        return ['status' => 'error', 'message' => 'Response: ' . $response->status()];

    } catch (\Exception $e) {
        $device->update(['status' => 'offline']);
        Log::error("Fingerspot ping failed [{$device->device_sn}]: " . $e->getMessage());
        return ['status' => 'offline', 'message' => $e->getMessage()];
    }
}

    /**
     * Ambil log absensi dari API fingerspot.io
     */
    public function fetchLogs(FingerspotDevice $device, ?string $startDate = null, ?string $endDate = null): array
    {
        try {
            $start = $startDate ?? now()->startOfDay()->format('Y-m-d H:i:s');
            $end   = $endDate   ?? now()->endOfDay()->format('Y-m-d H:i:s');

            $response = Http::timeout(30)
                ->withHeaders([
                    'Authorization' => 'Bearer ' . $device->api_token,
                    'Content-Type'  => 'application/json',
                    'Accept'        => 'application/json',
                ])
                ->post("{$this->baseUrl}/api/get_attlog", [
                    'trans_id'   => (string) $device->id,
                    'cloud_id'   => $device->device_sn,
                    'start_date' => $start,
                    'end_date'   => $end,
                ]);

            if (!$response->successful()) {
                Log::warning("Fingerspot fetchLogs failed [{$device->device_sn}]: " . $response->body());
                return ['success' => false, 'logs' => [], 'message' => $response->body()];
            }

            $json = $response->json();

            if (!($json['success'] ?? false)) {
                return [
                    'success' => false,
                    'logs'    => [],
                    'message' => $json['message'] ?? 'API returned success=false',
                ];
            }

            $logs = $json['data'] ?? [];

            return [
                'success' => true,
                'logs'    => $logs,
                'total'   => count($logs),
            ];

        } catch (\Exception $e) {
            Log::error("Fingerspot fetchLogs exception [{$device->device_sn}]: " . $e->getMessage());
            return ['success' => false, 'logs' => [], 'message' => $e->getMessage()];
        }
    }

    /**
 * Poll kartu baru untuk mode registrasi RFID
 * Dipakai saat admin assign kartu ke siswa via UI
 */
public function pollNewCard(FingerspotDevice $device, string $since): ?string
{
    try {
        $result = $this->fetchLogs(
            $device,
            $since,                          // start dari waktu klik Scan
            now()->format('Y-m-d H:i:s')     // sampai sekarang
        );

        if (!$result['success'] || empty($result['logs'])) {
            return null;
        }

        // Ambil log terbaru — field 'pin' = UID kartu RFID
        $latestLog = collect($result['logs'])->last();

        return $latestLog['pin']
            ?? $latestLog['uid']
            ?? $latestLog['card_number']
            ?? null;

    } catch (\Exception $e) {
        Log::warning("pollNewCard failed [{$device->device_sn}]: " . $e->getMessage());
        return null;
    }
}

    /**
     * Kirim satu user ke mesin absensi
     */
    public function pushUserToDevice(FingerspotDevice $device, array $userData): array
    {
        try {
            $response = Http::timeout(30)
                ->withHeaders([
                    'Authorization' => 'Bearer ' . $device->api_token,
                    'Content-Type'  => 'application/json',
                    'Accept'        => 'application/json',
                ])
                ->post("{$this->baseUrl}/api/set_userinfo", [
                    'trans_id' => (string) time(),
                    'cloud_id' => $device->device_sn,
                    'data'     => [
                        'pin'      => $userData['pin'],
                        'name'      => $userData['name'],
                        'privilege' => '0',
                        'password'  => '',
                        'rfid'     => $userData['rfid'] ?? '',
                        'template'  => '',
                    ],
                ]);

            $json = $response->json();

            if ($json['success'] ?? false) {
                return ['success' => true];
            }

            return ['success' => false, 'message' => $json['message'] ?? $response->body()];

        } catch (\Exception $e) {
            Log::error("pushUserToDevice failed [{$device->device_sn}]: " . $e->getMessage());
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * Kirim semua siswa & guru yang punya RFID ke semua device aktif
     */
    public function pushAllUsersToAllDevices(): array
    {
        $devices = FingerspotDevice::where('is_active', true)
            ->whereNotNull('api_token')
            ->get();

        if ($devices->isEmpty()) {
            return ['success' => false, 'message' => 'Tidak ada device aktif.'];
        }

        // Kumpulkan semua user yang punya RFID
        $users = [];

        // Siswa
        $siswa = \App\Models\Siswa::whereNotNull('rfid_uid')
            ->where('status', 'aktif')
            ->get();

        foreach ($siswa as $s) {
            if (!$s->device_pin) continue;
            $users[] = [
                'pin'  => $s->device_pin,
                'name' => $s->nama_lengkap,
                'rfid' => $s->rfid_uid,
                'device_pin' => $s->device_pin,
            ];
        }

        // Guru
        $guru = \App\Models\Guru::whereNotNull('rfid_uid')
            ->where('status', 'aktif')
            ->get();

        foreach ($guru as $g) {
            if (!$g->device_pin) continue;
            $users[] = [
                'pin'  => $g->device_pin,
                'name' => $g->nama_lengkap,
                'rfid' => $g->rfid_uid,
                'device_pin' => $g->device_pin,
            ];
        }

        if (empty($users)) {
            return ['success' => false, 'message' => 'Tidak ada user yang memiliki RFID.'];
        }

        $results = ['total' => count($users), 'berhasil' => 0, 'gagal' => 0, 'devices' => []];

        foreach ($devices as $device) {
            $deviceResult = ['device' => $device->nama_device, 'berhasil' => 0, 'gagal' => 0];

            foreach ($users as $user) {
                $result = $this->pushUserToDevice($device, $user);
                if ($result['success']) {
                    $deviceResult['berhasil']++;
                    $results['berhasil']++;
                } else {
                    $deviceResult['gagal']++;
                    $results['gagal']++;
                }
                // Jeda kecil agar tidak flood API
                usleep(200000); // 200ms
            }

            $results['devices'][] = $deviceResult;
        }

        return array_merge($results, ['success' => true]);
    }
     
    public function saveLogs(FingerspotDevice $device, array $logs): int
    {
        $saved = 0;

        foreach ($logs as $log) {
            // Field sesuai response fingerspot.io: pin = UID, scan_date = waktu
            $uid   = $log['pin']       ?? $log['uid']      ?? $log['card_number'] ?? null;
            $waktu = $log['scan_date'] ?? $log['time']     ?? $log['datetime']    ?? null;

            if (!$uid || !$waktu) continue;

            // Hindari duplikat berdasarkan device + uid + waktu
            $exists = \App\Models\FingerspotLog::where('device_id', $device->id)
                ->where('uid_kartu', strtoupper(trim($uid)))
                ->where('waktu', $waktu)
                ->exists();

            if (!$exists) {
                \App\Models\FingerspotLog::create([
                    'device_id'  => $device->id,
                    'uid_kartu'  => strtoupper(trim($uid)),
                    'waktu'      => $waktu,
                    'raw_data'   => json_encode($log),
                    'processed'  => false,
                ]);
                $saved++;
            }
        }

        // Update last sync & status
        $device->update([
            'last_sync_at' => now(),
            'status'       => 'online',
            'total_log'    => $device->total_log + $saved,
        ]);

        return $saved;
    }
}