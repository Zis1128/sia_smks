<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alumni extends Model
{
    use HasFactory;

    protected $table = 'alumni';

    protected $fillable = [
        'siswa_id', 'jurusan_id', 'tahun_lulus', 'nomor_ijazah',
        'status', 'nama_instansi', 'bidang', 'kota',
        'kontak_terkini', 'keterangan',
    ];

    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class);
    }

    public function jurusan(): BelongsTo
    {
        return $this->belongsTo(Jurusan::class);
    }

    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'bekerja'          => 'Bekerja',
            'kuliah'           => 'Kuliah',
            'wirausaha'        => 'Wirausaha',
            'tidak_diketahui'  => 'Tidak Diketahui',
            default            => $this->status,
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'bekerja'         => 'green',
            'kuliah'          => 'blue',
            'wirausaha'       => 'amber',
            'tidak_diketahui' => 'gray',
            default           => 'gray',
        };
    }

    public function scopeByTahun($query, string $tahun)
    {
        return $query->where('tahun_lulus', $tahun);
    }
}