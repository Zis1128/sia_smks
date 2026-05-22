<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tagihan extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'tagihan';

    protected $fillable = [
        'kode_tagihan', 'siswa_id', 'jenis_pembayaran_id',
        'kelas_id', 'tahun_akademik_id', 'bulan', 'tahun',
        'jumlah', 'jumlah_bayar', 'diskon', 'status',
        'jatuh_tempo', 'keterangan', 'dibuat_oleh',
    ];

    protected $casts = [
        'jumlah'       => 'decimal:2',
        'jumlah_bayar' => 'decimal:2',
        'diskon'       => 'decimal:2',
        'jatuh_tempo'  => 'date',
        'bulan'        => 'integer',
        'tahun'        => 'integer',
    ];

    protected $appends = [
    'sisa',
    'jumlah_format',
    'sisa_format',
    'jumlah_bayar_format',
    'status_color',
    'status_label',
    'nama_bulan',
    'is_overdue',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class);
    }

    public function jenisPembayaran(): BelongsTo
    {
        return $this->belongsTo(JenisPembayaran::class);
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }

    public function tahunAkademik(): BelongsTo
    {
        return $this->belongsTo(TahunAkademik::class);
    }

    public function pembayaran(): HasMany
    {
        return $this->hasMany(Pembayaran::class);
    }

    public function dibuatOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dibuat_oleh');
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getSisaAttribute(): float
    {
        return max(0, $this->jumlah - $this->jumlah_bayar - $this->diskon);
    }

    public function getJumlahFormatAttribute(): string
    {
        return 'Rp ' . number_format($this->jumlah, 0, ',', '.');
    }

    public function getSisaFormatAttribute(): string
    {
        return 'Rp ' . number_format($this->sisa, 0, ',', '.');
    }

    public function getJumlahBayarFormatAttribute(): string
    {
        return 'Rp ' . number_format($this->jumlah_bayar, 0, ',', '.');
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'lunas'       => 'bg-green-100 text-green-700',
            'sebagian'    => 'bg-amber-100 text-amber-700',
            'belum_lunas' => 'bg-red-100 text-red-700',
            default       => 'bg-gray-100 text-gray-500',
        };
    }

    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'lunas'       => 'Lunas',
            'sebagian'    => 'Sebagian',
            'belum_lunas' => 'Belum Lunas',
            default       => $this->status,
        };
    }

    public function getNamaBulanAttribute(): string
    {
        if (!$this->bulan) return '-';
        $bulan = ['','Januari','Februari','Maret','April','Mei','Juni',
                  'Juli','Agustus','September','Oktober','November','Desember'];
        return $bulan[$this->bulan] ?? '-';
    }

    public function getIsOverdueAttribute(): bool
    {
        return $this->jatuh_tempo
            && $this->jatuh_tempo->isPast()
            && $this->status !== 'lunas';
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeBelumLunas($query)
    {
        return $query->where('status', '!=', 'lunas');
    }

    public function scopeByKelas($query, int $kelasId)
    {
        return $query->where('kelas_id', $kelasId);
    }

    public function scopeByBulan($query, int $bulan, int $tahun)
    {
        return $query->where('bulan', $bulan)->where('tahun', $tahun);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    public static function generateKode(int $siswaId, string $kodeJenis, int $bulan = 0, int $tahun = 0): string
    {
        $bln  = $bulan > 0 ? str_pad($bulan, 2, '0', STR_PAD_LEFT) : '00';
        $thn  = $tahun > 0 ? substr($tahun, -2) : date('y');
        $sid  = str_pad($siswaId, 4, '0', STR_PAD_LEFT);
        return strtoupper("TGH-{$kodeJenis}-{$thn}{$bln}-{$sid}");
    }

    public function updateStatus(): void
    {
        $jumlahBayar = $this->pembayaran()
            ->where('status', 'verified')
            ->sum('jumlah');

        $this->jumlah_bayar = $jumlahBayar;
        $sisa = $this->jumlah - $jumlahBayar - $this->diskon;

        $this->status = match(true) {
            $sisa <= 0              => 'lunas',
            $jumlahBayar > 0        => 'sebagian',
            default                 => 'belum_lunas',
        };

        $this->save();
    }
}
