<?php

namespace App\Notifications;

use App\Models\Pembayaran;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PembayaranMenungguNotification extends Notification
{
    use Queueable;

    public function __construct(private Pembayaran $pembayaran) {}

    public function via($notifiable): array { return ['database']; }

    public function toDatabase($notifiable): array
    {
        return [
            'type'    => 'pembayaran_menunggu',
            'icon'    => 'clock',
            'color'   => 'amber',
            'title'   => 'Bukti Transfer Baru',
            'message' => "{$this->pembayaran->siswa?->nama_lengkap} mengirim bukti transfer {$this->pembayaran->jumlah_format}. Perlu diverifikasi.",
            'url'     => '/bendahara/verifikasi',
            'meta'    => ['kode' => $this->pembayaran->kode_pembayaran],
        ];
    }
}
