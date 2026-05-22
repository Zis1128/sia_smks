<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WaLog extends Model
{
    use HasFactory;

    protected $table = 'wa_log';

    protected $fillable = [
        'no_hp', 'nama_penerima', 'tipe', 'pesan',
        'reference_id', 'reference_type',
        'status', 'provider_response', 'sent_at',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
    ];

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'sent'    => 'bg-green-100 text-green-700',
            'failed'  => 'bg-red-100 text-red-700',
            'pending' => 'bg-amber-100 text-amber-700',
            default   => 'bg-gray-100 text-gray-500',
        };
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeFailed($query)
    {
        return $query->where('status', 'failed');
    }
}
