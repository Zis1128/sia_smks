<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Siswa extends Model
{
    use HasFactory;

    protected $table = 'siswa';

    protected $fillable = [
        'user_id', 'nis', 'nisn', 'nama_lengkap', 'rfid_uid',
        'kelas_id', 'jurusan_id', 'jenis_kelamin',
        'tempat_lahir', 'tanggal_lahir', 'alamat', 'no_hp',
        'nama_ayah', 'nama_ibu', 'no_hp_ortu', 'foto', 'status', 'device_pin',
    ];

    protected $casts = [
        'tanggal_lahir' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }

    public function jurusan(): BelongsTo
    {
        return $this->belongsTo(Jurusan::class);
    }

    public function orangTua(): HasMany
    {
        return $this->hasMany(OrangTua::class);
    }

    public function getFotoUrlAttribute(): ?string
    {
        if (!$this->foto) return null;
        return str_starts_with($this->foto, 'http')
            ? $this->foto
            : asset('storage/' . $this->foto);
    }

    public function getJenisKelaminLabelAttribute(): string
    {
        return match($this->jenis_kelamin) {
            'L' => 'Laki-laki',
            'P' => 'Perempuan',
            default => '-',
        };
    }

    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'aktif'    => 'Aktif',
            'nonaktif' => 'Nonaktif',
            'lulus'    => 'Lulus',
            'keluar'   => 'Keluar',
            default    => $this->status,
        };
    }

    public function scopeAktif($query)
    {
        return $query->where('status', 'aktif');
    }

    public function alumni(): HasOne
{
    return $this->hasOne(\App\Models\Alumni::class);
}
}
