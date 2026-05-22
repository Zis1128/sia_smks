<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FingerspotDevice extends Model
{
    use HasFactory;

    protected $table = 'fingerspot_device';

    protected $fillable = [
        'nama_device', 'device_sn', 'model', 'lokasi',
        'ip_address', 'api_token', 'status',
        'last_sync_at', 'total_log', 'keterangan', 'is_active',
    ];

    protected $casts = [
        'last_sync_at' => 'datetime',
        'is_active'    => 'boolean',
        'total_log'    => 'integer',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function logs(): HasMany
    {
        return $this->hasMany(FingerspotLog::class, 'device_id');
    }

    public function unprocessedLogs(): HasMany
    {
        return $this->hasMany(FingerspotLog::class, 'device_id')
            ->where('processed', false);
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'online'  => 'bg-green-100 text-green-700',
            'offline' => 'bg-gray-100 text-gray-500',
            'error'   => 'bg-red-100 text-red-700',
            default   => 'bg-gray-100 text-gray-500',
        };
    }

    public function getLastSyncLabelAttribute(): string
    {
        if (!$this->last_sync_at) return 'Belum pernah sync';
        return $this->last_sync_at->diffForHumans();
    }

    public function getMaskedTokenAttribute(): string
    {
        if (!$this->api_token) return '-';
        $len = strlen($this->api_token);
        if ($len <= 8) return str_repeat('*', $len);
        return substr($this->api_token, 0, 4)
             . str_repeat('*', $len - 8)
             . substr($this->api_token, -4);
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeOnline($query)
    {
        return $query->where('status', 'online');
    }
}
