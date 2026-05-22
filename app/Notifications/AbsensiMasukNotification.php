<?php

namespace App\Notifications;

use App\Models\AbsensiSiswa;
use Illuminate\Notifications\Notification;

class AbsensiMasukNotification extends Notification
{
    public function __construct(private AbsensiSiswa $absensi) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        $jam    = \Carbon\Carbon::parse($this->absensi->jam_masuk)->format('H:i');
        $status = $this->absensi->status === 'terlambat' ? '⚠️ Terlambat' : '✅ Hadir';

        return [
            'title'   => "Absensi {$status}",
            'message' => "Kamu tercatat {$this->absensi->status} pada jam {$jam}",
            'type'    => 'absensi',
            'icon'    => $this->absensi->status === 'terlambat' ? 'warning' : 'success',
            'url'     => '/siswa/absensi',
        ];
    }
}