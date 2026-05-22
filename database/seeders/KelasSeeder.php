<?php

namespace Database\Seeders;

use App\Models\Jurusan;
use App\Models\Kelas;
use App\Models\TahunAkademik;
use Illuminate\Database\Seeder;

class KelasSeeder extends Seeder
{
    public function run(): void
    {
        $tahun = TahunAkademik::where('is_aktif', true)->first();
        if (!$tahun) return;

        $jurusan      = Jurusan::all()->keyBy('kode');
        $tingkatMap   = [10 => 'X', 11 => 'XI', 12 => 'XII'];
        $jumlahKelas  = ['MP' => 2, 'BR' => 2, 'AKL' => 2, 'FKK' => 1, 'AKC' => 1, 'TSM' => 2];

        foreach ($jurusan as $kode => $j) {
            $jumlah = $jumlahKelas[$kode] ?? 1;
            foreach ([10, 11, 12] as $tingkat) {
                $label = $tingkatMap[$tingkat];
                for ($i = 1; $i <= $jumlah; $i++) {
                    $nama = "{$label} {$kode} {$i}";
                    Kelas::firstOrCreate(
                        ['nama' => $nama, 'tahun_akademik_id' => $tahun->id],
                        [
                            'tingkat'           => $tingkat,
                            'jurusan_id'        => $j->id,
                            'tahun_akademik_id' => $tahun->id,
                            'kapasitas'         => 36,
                            'is_active'         => true,
                        ]
                    );
                }
            }
        }
    }
}