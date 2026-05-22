<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JadwalPelajaran extends Model
{
    use HasFactory;

    protected $table = 'jadwal_pelajaran';

    protected $fillable = [
        'kelas_id', 'mata_pelajaran_id', 'guru_id',
        'tahun_akademik_id', 'hari', 'jam_mulai', 'jam_selesai', 'ruang',
    ];

    protected $casts = [
        'jam_mulai'   => 'string',
        'jam_selesai' => 'string',
    ];

    protected static $hariOrder = [
        'Senin' => 1, 'Selasa' => 2, 'Rabu' => 3,
        'Kamis' => 4, 'Jumat'  => 5, 'Sabtu' => 6,
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }

    public function mataPelajaran(): BelongsTo
    {
        return $this->belongsTo(MataPelajaran::class);
    }

    public function guru(): BelongsTo
    {
        return $this->belongsTo(User::class, 'guru_id');
    }

    public function tahunAkademik(): BelongsTo
    {
        return $this->belongsTo(TahunAkademik::class);
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getDurasiMenitAttribute(): int
    {
        $mulai   = \Carbon\Carbon::parse($this->jam_mulai);
        $selesai = \Carbon\Carbon::parse($this->jam_selesai);
        return $mulai->diffInMinutes($selesai);
    }

    public function getJamAttribute(): string
    {
        return substr($this->jam_mulai, 0, 5) . '–' . substr($this->jam_selesai, 0, 5);
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeByKelas($query, int $kelasId)
    {
        return $query->where('kelas_id', $kelasId);
    }

    public function scopeByGuru($query, int $guruId)
    {
        return $query->where('guru_id', $guruId);
    }

    public function scopeByTahunAktif($query)
    {
        $tahun = TahunAkademik::getAktif();
        if ($tahun) $query->where('tahun_akademik_id', $tahun->id);
        return $query;
    }

    // ─── Conflict Check ──────────────────────────────────────────────────────

    public static function hasGuruConflict(
        int $guruId, string $hari, string $jamMulai, string $jamSelesai,
        int $tahunAkademikId, ?int $excludeId = null
    ): bool {
        return static::where('guru_id', $guruId)
            ->where('hari', $hari)
            ->where('tahun_akademik_id', $tahunAkademikId)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->where(fn($q) =>
                $q->whereBetween('jam_mulai', [$jamMulai, $jamSelesai])
                  ->orWhereBetween('jam_selesai', [$jamMulai, $jamSelesai])
                  ->orWhere(fn($q2) =>
                    $q2->where('jam_mulai', '<=', $jamMulai)
                       ->where('jam_selesai', '>=', $jamSelesai)
                  )
            )->exists();
    }

    public static function hasKelasConflict(
        int $kelasId, string $hari, string $jamMulai, string $jamSelesai,
        int $tahunAkademikId, ?int $excludeId = null
    ): bool {
        return static::where('kelas_id', $kelasId)
            ->where('hari', $hari)
            ->where('tahun_akademik_id', $tahunAkademikId)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->where(fn($q) =>
                $q->whereBetween('jam_mulai', [$jamMulai, $jamSelesai])
                  ->orWhereBetween('jam_selesai', [$jamMulai, $jamSelesai])
                  ->orWhere(fn($q2) =>
                    $q2->where('jam_mulai', '<=', $jamMulai)
                       ->where('jam_selesai', '>=', $jamSelesai)
                  )
            )->exists();
    }
}
