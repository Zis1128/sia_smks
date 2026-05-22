<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IzinAbsensi extends Model
{
    use HasFactory;

    protected $table = 'izin_absensi';

    protected $fillable = [
        'siswa_id', 'kelas_id', 'tahun_akademik_id',
        'tanggal_mulai', 'tanggal_selesai', 'jenis',
        'keterangan', 'surat_file', 'status',
        'diproses_oleh', 'catatan_wali', 'diproses_at',
        'dibuat_oleh',
    ];

    protected $casts = [
        'tanggal_mulai'   => 'date',
        'tanggal_selesai' => 'date',
        'diproses_at'     => 'datetime',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class);
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }

    public function tahunAkademik(): BelongsTo
    {
        return $this->belongsTo(TahunAkademik::class);
    }

    public function diprosesOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'diproses_oleh');
    }

    public function dibuatOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dibuat_oleh');
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'pending'   => 'bg-amber-100 text-amber-700',
            'disetujui' => 'bg-green-100 text-green-700',
            'ditolak'   => 'bg-red-100 text-red-700',
            default     => 'bg-gray-100 text-gray-500',
        };
    }

    public function getJenisColorAttribute(): string
    {
        return match($this->jenis) {
            'izin'  => 'bg-blue-100 text-blue-700',
            'sakit' => 'bg-violet-100 text-violet-700',
            default => 'bg-gray-100 text-gray-500',
        };
    }

    public function getDurasiAttribute(): int
    {
        return $this->tanggal_mulai->diffInDays($this->tanggal_selesai) + 1;
    }

    public function getSuratUrlAttribute(): ?string
    {
        if (!$this->surat_file) return null;
        return asset('storage/' . $this->surat_file);
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeByKelas($query, int $kelasId)
    {
        return $query->where('kelas_id', $kelasId);
    }
}
