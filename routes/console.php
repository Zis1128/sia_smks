<?php

use App\Jobs\SyncFingerspotJob;
use App\Models\FingerspotDevice;
use Illuminate\Support\Facades\Schedule;

// ─── Sync fingerspot setiap 1 menit (jam sekolah 06:00–17:00) ────────────────
Schedule::call(function () {
    $devices = FingerspotDevice::where('is_active', true)
        ->whereNotNull('api_token')
        ->get();

    foreach ($devices as $device) {
        SyncFingerspotJob::dispatch(
            $device->id,
            now()->subMinutes(2)->format('Y-m-d H:i:s'),
            now()->format('Y-m-d H:i:s'),
        );
    }
})->everyMinute()
  ->between('06:00', '17:00')
  ->name('fingerspot-sync')
  ->withoutOverlapping();

// ─── Proses log yang belum terproses setiap 2 menit ─────────────────────────
Schedule::command('fingerspot:process --limit=500')
    ->everyTwoMinutes()
    ->between('06:00', '17:30')
    ->name('fingerspot-process')
    ->withoutOverlapping();

// ─── Auto mark alfa jam 17:00 setiap hari kerja ──────────────────────────────
Schedule::command('absensi:mark-alfa')
    ->weekdays()
    ->dailyAt('17:00')
    ->name('absensi-mark-alfa')
    ->withoutOverlapping();

    // ─── Reminder tagihan H-3 jatuh tempo — jam 08:00 setiap hari ────────────────
Schedule::command('tagihan:reminder --tipe=jatuh_tempo')
    ->weekdays()
    ->dailyAt('08:00')
    ->name('reminder-jatuh-tempo')
    ->withoutOverlapping();
 
// ─── Reminder tagihan terlambat — jam 09:00 setiap Senin ─────────────────────
Schedule::command('tagihan:reminder --tipe=terlambat')
    ->weeklyOn(1, '09:00')
    ->name('reminder-terlambat')
    ->withoutOverlapping();