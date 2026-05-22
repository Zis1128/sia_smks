<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Jurusan extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'jurusan';
    protected $appends = ['foto_url'];
    protected $fillable = [
        'kode',
        'nama',
        'deskripsi',
        'kompetensi_keahlian',
        'kepala_jurusan_id',
        'foto',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function kepalaJurusan(): BelongsTo
    {
        return $this->belongsTo(User::class, 'kepala_jurusan_id');
    }

    public function kelas(): HasMany
    {
        return $this->hasMany(Kelas::class);
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getFotoUrlAttribute(): ?string
    {
        if (!$this->foto) return null;
        return str_starts_with($this->foto, 'http')
            ? $this->foto
            : asset('storage/' . $this->foto);
    }

    public function getJumlahSiswaAttribute(): int
    {
        return $this->kelas()->withCount('siswa')->get()->sum('siswa_count');
    }

    public function getJumlahKelasAttribute(): int
    {
        return $this->kelas()->count();
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}