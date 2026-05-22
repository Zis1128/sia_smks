<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JenisPembayaran extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'jenis_pembayaran';

    protected $fillable = [
        'kode', 'nama', 'kategori', 'periode',
        'jumlah', 'tahun_akademik_id', 'jurusan_id',
        'tingkat', 'deskripsi', 'is_active',
    ];

    protected $casts = [
        'jumlah'    => 'decimal:2',
        'is_active' => 'boolean',
    ];

    protected $appends = [
    'jumlah_format',
    'kategori_label',
    'kategori_color',
    'periode_label',
    'sasaran',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function tahunAkademik(): BelongsTo
    {
        return $this->belongsTo(TahunAkademik::class);
    }

    public function jurusan(): BelongsTo
    {
        return $this->belongsTo(Jurusan::class);
    }

    public function tagihan(): HasMany
    {
        return $this->hasMany(Tagihan::class);
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getJumlahFormatAttribute(): string
    {
        return 'Rp ' . number_format($this->jumlah, 0, ',', '.');
    }

    public function getKategoriColorAttribute(): string
    {
        return match($this->kategori) {
            'spp'      => 'bg-blue-100 text-blue-700',
            'du'       => 'bg-amber-100 text-amber-700',
            'seragam'  => 'bg-teal-100 text-teal-700',
            'kegiatan' => 'bg-violet-100 text-violet-700',
            'lainnya'  => 'bg-gray-100 text-gray-600',
            default    => 'bg-gray-100 text-gray-600',
        };
    }

    public function getKategoriLabelAttribute(): string
    {
        return match($this->kategori) {
            'spp'      => 'SPP',
            'du'       => 'Dana Ujian',
            'seragam'  => 'Seragam',
            'kegiatan' => 'Kegiatan',
            'lainnya'  => 'Lainnya',
            default    => $this->kategori,
        };
    }

    public function getPeriodeLabelAttribute(): string
    {
        return match($this->periode) {
            'bulanan'  => 'Bulanan',
            'semester' => 'Per Semester',
            'tahunan'  => 'Tahunan',
            'sekali'   => 'Sekali Bayar',
            default    => $this->periode,
        };
    }

    public function getSasaranAttribute(): string
    {
        $jurusan = $this->jurusan?->kode ?? 'Semua Jurusan';
        $tingkat = $this->tingkat ?? 'Semua Tingkat';
        return "{$jurusan} / {$tingkat}";
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByTahun($query, int $tahunId)
    {
        return $query->where('tahun_akademik_id', $tahunId);
    }

    public function scopeForKelas($query, int $kelasId)
    {
        $kelas = Kelas::find($kelasId);
        if (!$kelas) return $query;

        return $query->where(function ($q) use ($kelas) {
            $q->whereNull('jurusan_id')
              ->orWhere('jurusan_id', $kelas->jurusan_id);
        })->where(function ($q) use ($kelas) {
            $q->whereNull('tingkat')
              ->orWhere('tingkat', $kelas->tingkat);
        });
    }
}
