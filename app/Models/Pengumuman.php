<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pengumuman extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'pengumuman';

    protected $fillable = [
        'judul', 'isi', 'sasaran', 'prioritas',
        'is_published', 'kirim_wa',
        'published_at', 'expired_at', 'dibuat_oleh',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'kirim_wa'     => 'boolean',
        'published_at' => 'datetime',
        'expired_at'   => 'datetime',
    ];

    protected $appends = ['prioritas_color', 'prioritas_label', 'sasaran_label'];

    public function dibuatOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dibuat_oleh');
    }

    public function getPrioritasColorAttribute(): string
    {
        return match($this->prioritas) {
            'mendesak' => 'bg-red-100 text-red-700 border-red-200',
            'penting'  => 'bg-amber-100 text-amber-700 border-amber-200',
            default    => 'bg-blue-100 text-blue-700 border-blue-200',
        };
    }

    public function getPrioritasLabelAttribute(): string
    {
        return match($this->prioritas) {
            'mendesak' => 'Mendesak',
            'penting'  => 'Penting',
            default    => 'Normal',
        };
    }

    public function getSasaranLabelAttribute(): string
    {
        return match($this->sasaran) {
            'siswa'     => 'Siswa',
            'guru'      => 'Guru & Staff',
            'orang_tua' => 'Orang Tua',
            'bendahara' => 'Bendahara',
            default     => 'Semua',
        };
    }

    public function scopePublished($query)
    {
        return $query->where('is_published', true)
            ->where(fn($q) => $q->whereNull('expired_at')->orWhere('expired_at', '>', now()));
    }

    public function scopeForRole($query, string $role)
    {
        return $query->where(fn($q) =>
            $q->where('sasaran', 'semua')->orWhere('sasaran', $role)
        );
    }
}