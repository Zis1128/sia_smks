<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TahunAkademik extends Model
{
    use HasFactory;

    protected $table = 'tahun_akademik';

    protected $fillable = [
        'tahun',
        'semester',
        'tanggal_mulai',
        'tanggal_selesai',
        'is_aktif',
        'keterangan',
    ];

    protected $casts = [
        'tanggal_mulai'   => 'date',
        'tanggal_selesai' => 'date',
        'is_aktif'        => 'boolean',
        'semester'        => 'integer',
    ];

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getNamaLengkapAttribute(): string
    {
        $sem = $this->semester === 1 ? 'Ganjil' : 'Genap';
        return "{$this->tahun} — Semester {$sem}";
    }

    public function getSemesterLabelAttribute(): string
    {
        return $this->semester === 1 ? 'Ganjil' : 'Genap';
    }

    public function getStatusAttribute(): string
    {
        $now = now()->toDateString();
        if ($now < $this->tanggal_mulai->toDateString()) return 'mendatang';
        if ($now > $this->tanggal_selesai->toDateString()) return 'selesai';
        return 'berjalan';
    }

    public function getDurasiAttribute(): string
    {
        $mulai   = $this->tanggal_mulai;
        $selesai = $this->tanggal_selesai;
        $months  = $mulai->diffInMonths($selesai);
        return "{$months} bulan";
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeAktif($query)
    {
        return $query->where('is_aktif', true);
    }

    // ─── Static Helpers ──────────────────────────────────────────────────────

    public static function getAktif(): ?self
    {
        return static::where('is_aktif', true)->first();
    }
}