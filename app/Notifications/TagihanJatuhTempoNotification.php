<?php

namespace App\Notifications;

use App\Models\Tagihan;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class TagihanJatuhTempoNotification extends Notification
{
    use Queueable;

    public function __construct(private Tagihan $tagihan) {}

    public function via($notifiable): array { return ['database']; }

    public function toDatabase($notifiable): array
    {
        return [
            'type'    => 'tagihan_jatuh_tempo',
            'icon'    => 'alert-circle',
            'color'   => 'red',
            'title'   => 'Tagihan Jatuh Tempo',
            'message' => "Tagihan {$this->tagihan->jenisPembayaran?->nama} {$this->tagihan->sisa_format} jatuh tempo {$this->tagihan->jatuh_tempo?->translatedFormat('d M Y')}.",
            'url'     => '/siswa/tagihan',
            'meta'    => ['kode' => $this->tagihan->kode_tagihan],
        ];
    }
}