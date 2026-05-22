<?php

namespace Database\Seeders;

use App\Models\Jurusan;
use Illuminate\Database\Seeder;

class JurusanSeeder extends Seeder
{
    public function run(): void
    {
        $jurusan = [
            [
                'kode'                => 'MP',
                'nama'                => 'Manajemen Perkantoran',
                'kompetensi_keahlian' => 'Otomatisasi dan Tata Kelola Perkantoran',
                'deskripsi'           => 'Jurusan yang mempelajari pengelolaan administrasi perkantoran, kesekretariatan, dan otomasi kantor modern.',
                'is_active'           => true,
            ],
            [
                'kode'                => 'BR',
                'nama'                => 'Bisnis Ritel',
                'kompetensi_keahlian' => 'Bisnis Daring dan Pemasaran',
                'deskripsi'           => 'Jurusan yang mempelajari manajemen bisnis ritel, pemasaran produk, dan perdagangan digital.',
                'is_active'           => true,
            ],
            [
                'kode'                => 'AKL',
                'nama'                => 'Akuntansi dan Keuangan Lembaga',
                'kompetensi_keahlian' => 'Akuntansi dan Keuangan Lembaga',
                'deskripsi'           => 'Jurusan yang mempelajari akuntansi, pembukuan keuangan, perpajakan, dan pengelolaan keuangan lembaga.',
                'is_active'           => true,
            ],
            [
                'kode'                => 'FKK',
                'nama'                => 'Farmasi Kesehatan dan Komunitas',
                'kompetensi_keahlian' => 'Farmasi Klinis dan Komunitas',
                'deskripsi'           => 'Jurusan yang mempelajari ilmu farmasi, pelayanan kefarmasian di apotek, rumah sakit, dan komunitas.',
                'is_active'           => true,
            ],
            [
                'kode'                => 'AKC',
                'nama'                => 'Asisten Keperawatan dan Caregiver',
                'kompetensi_keahlian' => 'Asisten Keperawatan',
                'deskripsi'           => 'Jurusan yang mempelajari dasar-dasar keperawatan, pertolongan pertama, dan perawatan pasien.',
                'is_active'           => true,
            ],
            [
                'kode'                => 'TSM',
                'nama'                => 'Teknik Sepeda Motor',
                'kompetensi_keahlian' => 'Teknik dan Bisnis Sepeda Motor',
                'deskripsi'           => 'Jurusan yang mempelajari teknik perawatan, perbaikan sepeda motor, dan manajemen bengkel.',
                'is_active'           => true,
            ],
        ];

        foreach ($jurusan as $data) {
            Jurusan::firstOrCreate(['kode' => $data['kode']], $data);
        }
    }
}