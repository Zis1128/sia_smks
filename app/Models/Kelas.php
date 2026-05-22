<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kelas extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'kelas';

    protected $fillable = [
        'nama',
        'tingkat',
        'jurusan_id',
        'tahun_akademik_id',
        'wali_kelas_id',
        'kapasitas',
        'is_active',
    ];

    protected $casts = [
        'tingkat'   => 'integer',
        'kapasitas' => 'integer',
        'is_active' => 'boolean',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function jurusan(): BelongsTo
    {
        return $this->belongsTo(Jurusan::class);
    }

    public function tahunAkademik(): BelongsTo
    {
        return $this->belongsTo(TahunAkademik::class);
    }

    public function waliKelas(): BelongsTo
    {
        return $this->belongsTo(User::class, 'wali_kelas_id');
    }

    public function siswa(): HasMany
    {
        return $this->hasMany(Siswa::class);
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getTingkatLabelAttribute(): string
    {
        return match($this->tingkat) {
            10 => 'Kelas X',
            11 => 'Kelas XI',
            12 => 'Kelas XII',
            default => "Kelas {$this->tingkat}",
        };
    }

    public function getJumlahSiswaAttribute(): int
    {
        return $this->siswa()->count();
    }

    public function getSisaKapasitasAttribute(): int
    {
        return $this->kapasitas - $this->jumlah_siswa;
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByTahunAktif($query)
    {
        $tahun = TahunAkademik::getAktif();
        if ($tahun) {
            $query->where('tahun_akademik_id', $tahun->id);
        }
        return $query;
    }
}