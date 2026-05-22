<?php

namespace App\Jobs;

use App\Models\AbsensiGuru;
use App\Models\AbsensiSiswa;
use App\Services\AbsensiNotificationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SendWaNotificationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries   = 2;
    public int $timeout = 30;

    public function __construct(
        private string $type,       // 'absensi_masuk_siswa' | 'absensi_pulang_siswa' | 'alfa_siswa' | 'absensi_guru'
        private int    $modelId,
    ) {}

    public function handle(AbsensiNotificationService $service): void
    {
        match($this->type) {
            'absensi_masuk_siswa'  => $this->handleSiswa($service, 'masuk'),
            'absensi_pulang_siswa' => $this->handleSiswa($service, 'pulang'),
            'alfa_siswa'           => $this->handleAlfa($service),
            'absensi_guru'         => $this->handleGuru($service),
            default => Log::warning("SendWaNotificationJob: unknown type {$this->type}"),
        };
    }

    private function handleSiswa(AbsensiNotificationService $service, string $jenis): void
    {
        $absensi = AbsensiSiswa::with(['siswa.orangTua', 'kelas'])->find($this->modelId);
        if (!$absensi) return;

        $jenis === 'masuk'
            ? $service->notifAbsensiMasukSiswa($absensi)
            : $service->notifAbsensiPulangSiswa($absensi);
    }

    private function handleAlfa(AbsensiNotificationService $service): void
    {
        $absensi = AbsensiSiswa::with(['siswa.orangTua', 'kelas'])->find($this->modelId);
        if ($absensi) $service->notifAlfaSiswa($absensi);
    }

    private function handleGuru(AbsensiNotificationService $service): void
    {
        $absensi = AbsensiGuru::with('guru')->find($this->modelId);
        if ($absensi) $service->notifAbsensiGuru($absensi);
    }

    public function failed(\Throwable $e): void
    {
        Log::error("SendWaNotificationJob failed [{$this->type} #{$this->modelId}]: " . $e->getMessage());
    }
}
