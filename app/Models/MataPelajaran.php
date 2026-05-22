<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MataPelajaran extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'mata_pelajaran';

    protected $fillable = [
        'kode', 'nama', 'jenis', 'jurusan_id',
        'jam_per_minggu', 'kkm', 'deskripsi', 'is_active',
    ];

    protected $casts = [
        'jam_per_minggu' => 'integer',
        'kkm'            => 'integer',
        'is_active'      => 'boolean',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function jurusan(): BelongsTo
    {
        return $this->belongsTo(Jurusan::class);
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getJenisLabelAttribute(): string
    {
        return match($this->jenis) {
            'umum'     => 'Umum',
            'produktif'=> 'Produktif',
            'mulok'    => 'Muatan Lokal',
            default    => $this->jenis,
        };
    }

    public function getJenisColorAttribute(): string
    {
        return match($this->jenis) {
            'umum'     => 'bg-blue-100 text-blue-700',
            'produktif'=> 'bg-amber-100 text-amber-700',
            'mulok'    => 'bg-teal-100 text-teal-700',
            default    => 'bg-gray-100 text-gray-700',
        };
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeUmum($query)
    {
        return $query->where('jenis', 'umum');
    }

    public function scopeProduktif($query)
    {
        return $query->where('jenis', 'produktif');
    }

    public function scopeForJurusan($query, int $jurusanId)
    {
        return $query->where(function ($q) use ($jurusanId) {
            $q->whereNull('jurusan_id')
              ->orWhere('jurusan_id', $jurusanId);
        });
    }
}
