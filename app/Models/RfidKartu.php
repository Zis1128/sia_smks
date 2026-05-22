<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RfidKartu extends Model
{
    use HasFactory;

    protected $table = 'rfid_kartu';

    protected $fillable = [
        'uid', 'user_type', 'user_id',
        'issued_at', 'expired_at',
        'status', 'keterangan',
    ];

    protected $casts = [
        'issued_at'  => 'date',
        'expired_at' => 'date',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'aktif'    => 'bg-green-100 text-green-700',
            'nonaktif' => 'bg-gray-100 text-gray-500',
            'hilang'   => 'bg-red-100 text-red-700',
            'rusak'    => 'bg-amber-100 text-amber-700',
            default    => 'bg-gray-100 text-gray-500',
        };
    }

    public function getIsExpiredAttribute(): bool
    {
        return $this->expired_at && $this->expired_at->isPast();
    }

    public function getUserTypeLabelAttribute(): string
    {
        return match($this->user_type) {
            'siswa' => 'Siswa',
            'guru'  => 'Guru / Staff',
            default => $this->user_type,
        };
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeAktif($query)
    {
        return $query->where('status', 'aktif');
    }

    public function scopeByUid($query, string $uid)
    {
        return $query->where('uid', $uid);
    }

    // ─── Static Helpers ──────────────────────────────────────────────────────

    public static function findByUid(string $uid): ?self
    {
        return static::where('uid', $uid)
            ->where('status', 'aktif')
            ->first();
    }
}
