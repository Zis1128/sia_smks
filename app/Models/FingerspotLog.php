<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FingerspotLog extends Model
{
    use HasFactory;

    protected $table = 'fingerspot_log';

    protected $fillable = [
        'device_id', 'uid_kartu', 'waktu',
        'raw_data', 'processed', 'process_note',
    ];

    protected $casts = [
        'waktu'     => 'datetime',
        'processed' => 'boolean',
        'raw_data'  => 'array',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function device(): BelongsTo
    {
        return $this->belongsTo(FingerspotDevice::class, 'device_id');
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeUnprocessed($query)
    {
        return $query->where('processed', false);
    }

    public function scopeToday($query)
    {
        return $query->whereDate('waktu', today());
    }
}
