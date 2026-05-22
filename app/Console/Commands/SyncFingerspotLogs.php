<?php

namespace App\Console\Commands;

use App\Models\FingerspotDevice;
use App\Services\FingerspotService;
use Illuminate\Console\Command;

class SyncFingerspotLogs extends Command
{
    protected $signature = 'fingerspot:sync
                            {--device= : ID device spesifik, kosong = semua device aktif}
                            {--date=   : Tanggal spesifik (Y-m-d), kosong = hari ini}
                            {--hours=1 : Tarik log N jam terakhir}';

    protected $description = 'Sinkronisasi log absensi dari API fingerspot.io';

    public function handle(FingerspotService $service): int
    {
        $deviceId = $this->option('device');
        $date     = $this->option('date');
        $hours    = (int) $this->option('hours');

        // Tentukan rentang waktu
        if ($date) {
            $startDate = \Carbon\Carbon::parse($date)->startOfDay()->format('Y-m-d H:i:s');
            $endDate   = \Carbon\Carbon::parse($date)->endOfDay()->format('Y-m-d H:i:s');
        } else {
            $startDate = now()->subHours($hours)->format('Y-m-d H:i:s');
            $endDate   = now()->format('Y-m-d H:i:s');
        }

        // Ambil device
        $query = FingerspotDevice::where('is_active', true)
            ->whereNotNull('api_token');

        if ($deviceId) {
            $query->where('id', $deviceId);
        }

        $devices = $query->get();

        if ($devices->isEmpty()) {
            $this->warn('Tidak ada device aktif dengan API token.');
            return self::FAILURE;
        }

        $this->info("Sync fingerspot: {$devices->count()} device | {$startDate} s/d {$endDate}");
        $this->newLine();

        $totalSaved = 0;

        foreach ($devices as $device) {
            $this->line("→ [{$device->device_sn}] {$device->nama_device}...");

            $result = $service->fetchLogs($device, $startDate, $endDate);

            if (!$result['success']) {
                $this->error("  ✗ Gagal: " . ($result['message'] ?? 'Unknown'));
                $device->update(['status' => 'error']);
                continue;
            }

            $saved = $service->saveLogs($device, $result['logs']);
            $totalSaved += $saved;

            $this->info("  ✓ {$saved} log baru dari {$result['total']} total");
        }

        $this->newLine();
        $this->info("Selesai. Total {$totalSaved} log baru disimpan.");

        return self::SUCCESS;
    }
}