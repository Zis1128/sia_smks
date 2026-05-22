<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pembayaran extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'pembayaran';

    protected $fillable = [
        'kode_pembayaran', 'tagihan_id', 'siswa_id', 'jumlah',
        'metode', 'status', 'bukti_transfer',
        'bank_tujuan', 'no_rekening', 'nama_pengirim',
        'tanggal_bayar', 'catatan',
        'diterima_oleh', 'diverifikasi_oleh', 'verified_at',
        'alasan_reject', 'midtrans_order_id', 'midtrans_transaction_id',
    ];

    protected $casts = [
        'jumlah'      => 'decimal:2',
        'tanggal_bayar' => 'datetime',
        'verified_at'   => 'datetime',
    ];

    protected $appends = [
        'jumlah_format', 'status_color', 'status_label', 'metode_label',
    ];

    // ─── Relasi ──────────────────────────────────────────────────────────────

    public function tagihan(): BelongsTo
    {
        return $this->belongsTo(Tagihan::class);
    }

    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class);
    }

    public function diterimaPenerima(): BelongsTo
    {
        return $this->belongsTo(User::class, 'diterima_oleh');
    }

    public function diverifikasiOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'diverifikasi_oleh');
    }

    // ─── Accessors ───────────────────────────────────────────────────────────

    public function getJumlahFormatAttribute(): string
    {
        return 'Rp ' . number_format($this->jumlah, 0, ',', '.');
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'verified' => 'bg-green-100 text-green-700',
            'pending'  => 'bg-amber-100 text-amber-700',
            'rejected' => 'bg-red-100 text-red-700',
            default    => 'bg-gray-100 text-gray-500',
        };
    }

    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'verified' => 'Terverifikasi',
            'pending'  => 'Menunggu',
            'rejected' => 'Ditolak',
            default    => $this->status,
        };
    }

    public function getMetodeLabelAttribute(): string
    {
        return match($this->metode) {
            'cash'     => 'Tunai',
            'transfer' => 'Transfer Bank',
            'midtrans' => 'Pembayaran Online',
            default    => $this->metode,
        };
    }

    public function getBuktiUrlAttribute(): ?string
    {
        return $this->bukti_transfer ? asset('storage/' . $this->bukti_transfer) : null;
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeVerified($query)
    {
        return $query->where('status', 'verified');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    // ─── Static Helpers ──────────────────────────────────────────────────────

    public static function generateKode(int $tagihanId): string
    {
        $prefix = 'PAY';
        $date   = now()->format('ymd');
        $seq    = str_pad($tagihanId, 5, '0', STR_PAD_LEFT);
        $rand   = strtoupper(substr(uniqid(), -3));
        return "{$prefix}-{$date}-{$seq}-{$rand}";
    }
}
