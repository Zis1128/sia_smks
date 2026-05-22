<?php

namespace Database\Seeders;

use App\Models\TahunAkademik;
use Illuminate\Database\Seeder;

class TahunAkademikSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            [
                'tahun'           => '2023/2024',
                'semester'        => 1,
                'tanggal_mulai'   => '2023-07-17',
                'tanggal_selesai' => '2023-12-22',
                'is_aktif'        => false,
                'keterangan'      => 'Semester Ganjil TP 2023/2024',
            ],
            [
                'tahun'           => '2023/2024',
                'semester'        => 2,
                'tanggal_mulai'   => '2024-01-08',
                'tanggal_selesai' => '2024-06-21',
                'is_aktif'        => false,
                'keterangan'      => 'Semester Genap TP 2023/2024',
            ],
            [
                'tahun'           => '2024/2025',
                'semester'        => 1,
                'tanggal_mulai'   => '2024-07-15',
                'tanggal_selesai' => '2024-12-20',
                'is_aktif'        => false,
                'keterangan'      => 'Semester Ganjil TP 2024/2025',
            ],
            [
                'tahun'           => '2024/2025',
                'semester'        => 2,
                'tanggal_mulai'   => '2025-01-06',
                'tanggal_selesai' => '2025-06-20',
                'is_aktif'        => false,
                'keterangan'      => 'Semester Genap TP 2024/2025',
            ],
            [
                'tahun'           => '2025/2026',
                'semester'        => 1,
                'tanggal_mulai'   => '2025-07-14',
                'tanggal_selesai' => '2025-12-19',
                'is_aktif'        => false,
                'keterangan'      => 'Semester Ganjil TP 2025/2026',
            ],
            [
                'tahun'           => '2025/2026',
                'semester'        => 2,
                'tanggal_mulai'   => '2026-01-05',
                'tanggal_selesai' => '2026-06-19',
                'is_aktif'        => true,   // ← AKTIF SEKARANG
                'keterangan'      => 'Semester Genap TP 2025/2026',
            ],
        ];

        foreach ($data as $item) {
            TahunAkademik::firstOrCreate(
                ['tahun' => $item['tahun'], 'semester' => $item['semester']],
                $item
            );
        }
    }
}