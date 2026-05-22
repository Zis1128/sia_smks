<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AbsensiSiswa extends Model
{
    use HasFactory;

    protected $table = 'absensi_siswa';

    protected $fillable = [
        'siswa_id', 'kelas_id', 'tahun_akademik_id',
        'tanggal', 'jam_masuk', 'jam_keluar',
        'status', 'keterangan', 'fingerspot_log_id', 'dicatat_oleh',
    ];

    protected $casts = [
        'tanggal' => 'date',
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

    public function fingerspotLog(): BelongsTo
    {
        return $this->belongsTo(FingerspotLog::class);
    }

    public function dicatatOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dicatat_oleh');
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'hadir'     => 'bg-green-100 text-green-700',
            'terlambat' => 'bg-amber-100 text-amber-700',
            'izin'      => 'bg-blue-100 text-blue-700',
            'sakit'     => 'bg-violet-100 text-violet-700',
            'alfa'      => 'bg-red-100 text-red-700',
            default     => 'bg-gray-100 text-gray-500',
        };
    }

    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'hadir'     => 'Hadir',
            'terlambat' => 'Terlambat',
            'izin'      => 'Izin',
            'sakit'     => 'Sakit',
            'alfa'      => 'Alfa',
            default     => $this->status,
        };
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeHariIni($query)
    {
        return $query->whereDate('tanggal', today());
    }

    public function scopeByKelas($query, int $kelasId)
    {
        return $query->where('kelas_id', $kelasId);
    }

    public function scopeByBulan($query, int $bulan, int $tahun)
    {
        return $query->whereMonth('tanggal', $bulan)->whereYear('tanggal', $tahun);
    }
}
