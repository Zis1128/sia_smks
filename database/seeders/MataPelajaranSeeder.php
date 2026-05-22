<?php

namespace Database\Seeders;

use App\Models\Jurusan;
use App\Models\MataPelajaran;
use Illuminate\Database\Seeder;

class MataPelajaranSeeder extends Seeder
{
    public function run(): void
    {
        // ── Mapel Umum (lintas jurusan) ───────────────────────────────────────
        $umum = [
            ['kode' => 'PAI',   'nama' => 'Pendidikan Agama Islam & Budi Pekerti', 'jam' => 3,  'kkm' => 75],
            ['kode' => 'PPKN',  'nama' => 'Pendidikan Pancasila',                  'jam' => 2,  'kkm' => 75],
            ['kode' => 'BIND',  'nama' => 'Bahasa Indonesia',                      'jam' => 4,  'kkm' => 75],
            ['kode' => 'MTK',   'nama' => 'Matematika',                            'jam' => 4,  'kkm' => 75],
            ['kode' => 'SEJ',   'nama' => 'Sejarah Indonesia',                     'jam' => 2,  'kkm' => 75],
            ['kode' => 'BING',  'nama' => 'Bahasa Inggris',                        'jam' => 3,  'kkm' => 75],
            ['kode' => 'PJOK',  'nama' => 'Pendidikan Jasmani, OR & Kesehatan',    'jam' => 2,  'kkm' => 75],
            ['kode' => 'PKWU',  'nama' => 'Prakarya & Kewirausahaan',              'jam' => 2,  'kkm' => 75],
            ['kode' => 'BKPI',  'nama' => 'Bimbingan Karier & Prod. Kerja',        'jam' => 1,  'kkm' => 75],
        ];

        foreach ($umum as $m) {
            MataPelajaran::firstOrCreate(['kode' => $m['kode']], [
                'nama'           => $m['nama'],
                'jenis'          => 'umum',
                'jurusan_id'     => null,
                'jam_per_minggu' => $m['jam'],
                'kkm'            => $m['kkm'],
                'is_active'      => true,
            ]);
        }

        // ── Mapel Produktif per Jurusan ───────────────────────────────────────
        $jurusan = Jurusan::all()->keyBy('kode');

        $produktif = [
            'AKL' => [
                ['kode' => 'AKL-DE',  'nama' => 'Dasar-Dasar Akuntansi & Keuangan',        'jam' => 6,  'kkm' => 78],
                ['kode' => 'AKL-AKU', 'nama' => 'Akuntansi Umum',                           'jam' => 5,  'kkm' => 78],
                ['kode' => 'AKL-KPJ', 'nama' => 'Komputer Akuntansi (MYOB/Accurate)',        'jam' => 4,  'kkm' => 78],
                ['kode' => 'AKL-PJK', 'nama' => 'Administrasi Pajak',                       'jam' => 3,  'kkm' => 78],
                ['kode' => 'AKL-AKP', 'nama' => 'Akuntansi Perbankan & Keuangan Mikro',     'jam' => 4,  'kkm' => 78],
            ],
            'MP' => [
                ['kode' => 'MP-DE',   'nama' => 'Dasar-Dasar Manajemen Perkantoran',        'jam' => 6,  'kkm' => 75],
                ['kode' => 'MP-OTK',  'nama' => 'Otomatisasi & Tata Kelola Perkantoran',    'jam' => 5,  'kkm' => 75],
                ['kode' => 'MP-KOM',  'nama' => 'Komunikasi Bisnis',                        'jam' => 3,  'kkm' => 75],
                ['kode' => 'MP-ADM',  'nama' => 'Administrasi Umum',                        'jam' => 4,  'kkm' => 75],
            ],
            'BR' => [
                ['kode' => 'BR-DE',   'nama' => 'Dasar-Dasar Bisnis & Pemasaran',           'jam' => 6,  'kkm' => 75],
                ['kode' => 'BR-PMS',  'nama' => 'Pemasaran Online',                         'jam' => 5,  'kkm' => 75],
                ['kode' => 'BR-RIT',  'nama' => 'Bisnis Ritel',                             'jam' => 4,  'kkm' => 75],
                ['kode' => 'BR-KWU',  'nama' => 'Kewirausahaan Bisnis',                     'jam' => 3,  'kkm' => 75],
            ],
            'FKK' => [
                ['kode' => 'FKK-DE',  'nama' => 'Dasar-Dasar Farmasi',                      'jam' => 6,  'kkm' => 78],
                ['kode' => 'FKK-FAR', 'nama' => 'Farmakologi Dasar',                        'jam' => 4,  'kkm' => 78],
                ['kode' => 'FKK-PEL', 'nama' => 'Pelayanan Kefarmasian',                    'jam' => 5,  'kkm' => 78],
                ['kode' => 'FKK-KIM', 'nama' => 'Kimia Farmasi',                            'jam' => 4,  'kkm' => 78],
            ],
            'AKC' => [
                ['kode' => 'AKC-DE',  'nama' => 'Dasar-Dasar Keperawatan',                  'jam' => 6,  'kkm' => 78],
                ['kode' => 'AKC-ANT', 'nama' => 'Anatomi & Fisiologi',                      'jam' => 4,  'kkm' => 78],
                ['kode' => 'AKC-KEP', 'nama' => 'Keperawatan Dasar',                        'jam' => 5,  'kkm' => 78],
                ['kode' => 'AKC-GIZ', 'nama' => 'Ilmu Gizi',                                'jam' => 3,  'kkm' => 78],
            ],
            'TSM' => [
                ['kode' => 'TSM-DE',  'nama' => 'Dasar-Dasar Teknik Otomotif',              'jam' => 6,  'kkm' => 78],
                ['kode' => 'TSM-MES', 'nama' => 'Pemeliharaan Mesin Sepeda Motor',          'jam' => 6,  'kkm' => 78],
                ['kode' => 'TSM-KLI', 'nama' => 'Pemeliharaan Kelistrikan Sepeda Motor',    'jam' => 4,  'kkm' => 78],
                ['kode' => 'TSM-BEN', 'nama' => 'Manajemen Bengkel',                        'jam' => 3,  'kkm' => 78],
            ],
        ];

        foreach ($produktif as $kodeJurusan => $mapels) {
            $j = $jurusan->get($kodeJurusan);
            if (!$j) continue;
            foreach ($mapels as $m) {
                MataPelajaran::firstOrCreate(['kode' => $m['kode']], [
                    'nama'           => $m['nama'],
                    'jenis'          => 'produktif',
                    'jurusan_id'     => $j->id,
                    'jam_per_minggu' => $m['jam'],
                    'kkm'            => $m['kkm'],
                    'is_active'      => true,
                ]);
            }
        }

        // ── Muatan Lokal ─────────────────────────────────────────────────────
        MataPelajaran::firstOrCreate(['kode' => 'ML-BAL'], [
            'nama'           => 'Bahasa Lampung',
            'jenis'          => 'mulok',
            'jurusan_id'     => null,
            'jam_per_minggu' => 2,
            'kkm'            => 75,
            'is_active'      => true,
        ]);
    }
}
