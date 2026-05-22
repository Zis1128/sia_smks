<?php

namespace App\Notifications;

use App\Models\Pembayaran;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PembayaranDiterimaNotification extends Notification
{
    use Queueable;

    public function __construct(private Pembayaran $pembayaran) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        $tagihan = $this->pembayaran->tagihan;
        return [
            'type'    => 'pembayaran_diterima',
            'icon'    => 'check-circle',
            'color'   => 'green',
            'title'   => 'Pembayaran Diterima',
            'message' => "Pembayaran {$this->pembayaran->jumlah_format} untuk {$tagihan?->jenisPembayaran?->nama} telah diverifikasi.",
            'url'     => '/siswa/tagihan',
            'meta'    => [
                'kode'    => $this->pembayaran->kode_pembayaran,
                'jumlah'  => $this->pembayaran->jumlah_format,
                'metode'  => $this->pembayaran->metode_label,
            ],
        ];
    }
}
