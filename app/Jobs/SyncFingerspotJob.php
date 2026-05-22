<?php

namespace App\Jobs;

use App\Models\FingerspotDevice;
use App\Services\AbsensiProcessorService;
use App\Services\FingerspotService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SyncFingerspotJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries   = 3;
    public int $timeout = 120;

    public function __construct(
        private int $deviceId,
        private string $startDate,
        private string $endDate,
    ) {}

    public function handle(FingerspotService $sync, AbsensiProcessorService $processor): void
    {
        $device = FingerspotDevice::find($this->deviceId);

        if (!$device || !$device->is_active) {
            Log::info("SyncFingerspotJob: Device #{$this->deviceId} tidak aktif, skip.");
            return;
        }

        // 1. Fetch log dari API
        $result = $sync->fetchLogs($device, $this->startDate, $this->endDate);

        if (!$result['success']) {
            Log::warning("SyncFingerspotJob: Fetch gagal [{$device->device_sn}]: " . $result['message']);
            return;
        }

        // 2. Simpan log ke DB
        $saved = $sync->saveLogs($device, $result['logs']);
        Log::info("SyncFingerspotJob: {$saved} log baru dari {$device->device_sn}");

        // 3. Proses log → absensi
        $processed = $processor->processBatch(200);
        Log::info("SyncFingerspotJob: Processed " . array_sum($processed) . " log → absensi");
    }

    public function failed(\Throwable $e): void
    {
        Log::error("SyncFingerspotJob failed device #{$this->deviceId}: " . $e->getMessage());
    }
}
