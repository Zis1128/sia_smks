<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrangTua extends Model
{
    use HasFactory;

    protected $table = 'orang_tua';

    protected $fillable = [
        'user_id', 'siswa_id', 'nama',
        'no_hp_wa', 'hubungan', 'pekerjaan', 'alamat',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class);
    }

    public function getHubunganLabelAttribute(): string
    {
        return match($this->hubungan) {
            'ayah' => 'Ayah',
            'ibu'  => 'Ibu',
            'wali' => 'Wali',
            default => $this->hubungan,
        };
    }
}