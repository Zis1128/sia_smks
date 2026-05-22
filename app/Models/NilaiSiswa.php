<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class NilaiSiswa extends Model
{
    use SoftDeletes;

    protected $table = 'nilai_siswa';

    protected $fillable = [
        'siswa_id', 'mata_pelajaran_id', 'kelas_id', 'tahun_akademik_id', 'semester',
        'nilai_harian', 'nilai_tugas', 'nilai_praktik', 'rata_formatif',
        'nilai_sikap', 'predikat_sikap', 'deskripsi_sikap',
        'sts', 'sas',
        'nilai_akhir', 'predikat', 'catatan',
        'status', 'inputted_by', 'finalized_by', 'finalized_at',
    ];

    protected $casts = [
        'nilai_harian'  => 'array',
        'nilai_tugas'   => 'array',
        'nilai_praktik' => 'array',
        'finalized_at'  => 'datetime',
        'rata_formatif' => 'decimal:2',
        'nilai_sikap'   => 'decimal:2',
        'sts'           => 'decimal:2',
        'sas'           => 'decimal:2',
        'nilai_akhir'   => 'decimal:2',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────
    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class);
    }

    public function mataPelajaran(): BelongsTo
    {
        return $this->belongsTo(MataPelajaran::class, 'mata_pelajaran_id');
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }

    public function tahunAkademik(): BelongsTo
    {
        return $this->belongsTo(TahunAkademik::class);
    }

    public function inputtedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'inputted_by');
    }

    public function finalizedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'finalized_by');
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Hitung rata-rata formatif dari NH + Tugas + Praktik
     */
    public function hitungFormatif(): float
    {
        $components = [];

        if (!empty($this->nilai_harian)) {
            $nh = collect($this->nilai_harian)->avg();
            if ($nh !== null) $components[] = $nh;
        }
        if (!empty($this->nilai_tugas)) {
            $tugas = collect($this->nilai_tugas)->avg();
            if ($tugas !== null) $components[] = $tugas;
        }
        if (!empty($this->nilai_praktik)) {
            $praktik = collect($this->nilai_praktik)->avg();
            if ($praktik !== null) $components[] = $praktik;
        }

        return count($components) > 0 ? round(collect($components)->avg(), 2) : 0;
    }

    /**
     * Hitung nilai akhir:
     * NA = Formatif×40% + Sikap×10% + STS×25% + SAS×25%
     */
    public function hitungNilaiAkhir(): float
    {
        $formatif = $this->rata_formatif ?? $this->hitungFormatif();
        $sikap    = $this->nilai_sikap  ?? 0;
        $sts      = $this->sts          ?? 0;
        $sas      = $this->sas          ?? 0;

        return round(
            ($formatif * 0.40) +
            ($sikap    * 0.10) +
            ($sts      * 0.25) +
            ($sas      * 0.25),
            2
        );
    }

    /**
     * Tentukan predikat dari nilai angka
     */
    public static function getPredikat(float $nilai): string
    {
        return match(true) {
            $nilai >= 90 => 'A',
            $nilai >= 75 => 'B',
            $nilai >= 60 => 'C',
            default      => 'D',
        };
    }

    /**
     * Label predikat
     */
    public static function getLabelPredikat(string $predikat): string
    {
        return match($predikat) {
            'A' => 'Sangat Baik',
            'B' => 'Baik',
            'C' => 'Cukup',
            'D' => 'Perlu Bimbingan',
            default => '-',
        };
    }

    /**
     * Hitung dan simpan semua nilai otomatis
     */
    public function recalculate(): void
    {
        $formatif   = $this->hitungFormatif();
        $nilaiAkhir = $this->hitungNilaiAkhir();

        // Update predikat sikap
        $predikatSikap = $this->nilai_sikap
            ? self::getPredikat((float) $this->nilai_sikap)
            : null;

        $this->update([
            'rata_formatif'  => $formatif,
            'nilai_akhir'    => $nilaiAkhir,
            'predikat'       => self::getPredikat($nilaiAkhir),
            'predikat_sikap' => $predikatSikap,
        ]);
    }

    // ── Scopes ────────────────────────────────────────────────────────────────
    public function scopeFinal($query)
    {
        return $query->where('status', 'final');
    }

    public function scopeDraft($query)
    {
        return $query->where('status', 'draft');
    }
}