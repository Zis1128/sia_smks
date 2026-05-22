<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class AbsensiAlfaNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $tanggal,
        private int $jumlahSiswa
    ) {}

    public function via($notifiable): array { return ['database']; }

    public function toDatabase($notifiable): array
    {
        return [
            'type'    => 'absensi_alfa',
            'icon'    => 'user-x',
            'color'   => 'red',
            'title'   => 'Siswa Tidak Hadir',
            'message' => "{$this->jumlahSiswa} siswa tercatat alfa pada {$this->tanggal}.",
            'url'     => '/superadmin/absensi-siswa',
            'meta'    => ['tanggal' => $this->tanggal, 'jumlah' => $this->jumlahSiswa],
        ];
    }
}