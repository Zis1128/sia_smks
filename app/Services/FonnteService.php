<?php

namespace App\Services;

use App\Models\WaLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FonnteService
{
    private string $apiKey;
    private string $sender;
    private string $baseUrl = 'https://api.fonnte.com';

    public function __construct()
    {
        $this->apiKey = config('services.fonnte.api_key', '');
        $this->sender = config('services.fonnte.sender', '');
    }

    /**
     * Kirim pesan WA ke satu nomor
     */
    public function send(string $noHp, string $pesan, string $tipe = 'info', ?int $referenceId = null, ?string $referenceType = null, ?string $namaPenerima = null): bool
    {
        // Normalisasi nomor HP (08xxx → 628xxx)
        $noHp = $this->normalizePhone($noHp);

        // Simpan ke wa_log dulu
        $log = WaLog::create([
            'no_hp'          => $noHp,
            'nama_penerima'  => $namaPenerima,
            'tipe'           => $tipe,
            'pesan'          => $pesan,
            'reference_id'   => $referenceId,
            'reference_type' => $referenceType,
            'status'         => 'pending',
        ]);

        if (empty($this->apiKey)) {
            Log::warning("FonnteService: API key belum dikonfigurasi. Pesan tidak terkirim ke {$noHp}");
            $log->update(['status' => 'failed', 'provider_response' => 'API key not configured']);
            return false;
        }

        try {
            $response = Http::timeout(15)
                ->withHeaders(['Authorization' => $this->apiKey])
                ->post("{$this->baseUrl}/send", [
                    'target'  => $noHp,
                    'message' => $pesan,
                    'sender'  => $this->sender ?: null,
                    'countryCode' => '62',
                ]);

            $json = $response->json();

            if ($response->successful() && ($json['status'] ?? false)) {
                $log->update([
                    'status'            => 'sent',
                    'provider_response' => json_encode($json),
                    'sent_at'           => now(),
                ]);
                return true;
            }

            $log->update([
                'status'            => 'failed',
                'provider_response' => json_encode($json),
            ]);

            Log::warning("Fonnte send failed to {$noHp}: " . json_encode($json));
            return false;

        } catch (\Exception $e) {
            $log->update([
                'status'            => 'failed',
                'provider_response' => $e->getMessage(),
            ]);
            Log::error("FonnteService exception: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Kirim ke beberapa nomor sekaligus
     */
    public function sendBulk(array $targets, string $pesan, string $tipe = 'info'): array
    {
        $results = ['sent' => 0, 'failed' => 0];
        foreach ($targets as $target) {
            $success = $this->send(
                $target['no_hp'],
                $pesan,
                $tipe,
                $target['reference_id'] ?? null,
                $target['reference_type'] ?? null,
                $target['nama'] ?? null,
            );
            $success ? $results['sent']++ : $results['failed']++;
        }
        return $results;
    }

    /**
     * Normalisasi nomor HP Indonesia
     */
    private function normalizePhone(string $phone): string
    {
        $phone = preg_replace('/[^0-9]/', '', $phone);

        if (str_starts_with($phone, '0')) {
            $phone = '62' . substr($phone, 1);
        } elseif (!str_starts_with($phone, '62')) {
            $phone = '62' . $phone;
        }

        return $phone;
    }
}
