<?php

namespace Database\Seeders;

use App\Models\JenisPembayaran;
use App\Models\Jurusan;
use App\Models\TahunAkademik;
use Illuminate\Database\Seeder;

class JenisPembayaranSeeder extends Seeder
{
    public function run(): void
    {
        $tahunAktif = TahunAkademik::getAktif();
        if (!$tahunAktif) return;

        $jurusan = Jurusan::all()->keyBy('kode');

        // ── SPP Umum (semua jurusan) ──────────────────────────────────────────
        $sppUmum = [
            ['kode' => 'SPP-X',   'nama' => 'SPP Kelas X',   'tingkat' => 'X',   'jumlah' => 200000],
            ['kode' => 'SPP-XI',  'nama' => 'SPP Kelas XI',  'tingkat' => 'XI',  'jumlah' => 200000],
            ['kode' => 'SPP-XII', 'nama' => 'SPP Kelas XII', 'tingkat' => 'XII', 'jumlah' => 200000],
        ];

        foreach ($sppUmum as $s) {
            JenisPembayaran::firstOrCreate(['kode' => $s['kode']], [
                'nama'             => $s['nama'],
                'kategori'         => 'spp',
                'periode'          => 'bulanan',
                'jumlah'           => $s['jumlah'],
                'tahun_akademik_id'=> $tahunAktif->id,
                'jurusan_id'       => null,
                'tingkat'          => $s['tingkat'],
                'deskripsi'        => 'SPP bulanan ' . $s['tingkat'],
                'is_active'        => true,
            ]);
        }

        // ── Dana Usaha per Jurusan ────────────────────────────────────────────
        $duPerJurusan = [
            'AKL' => ['kode' => 'DU-AKL', 'nama' => 'Dana Ujian AKL',  'jumlah' => 500000],
            'MP'  => ['kode' => 'DU-MP',  'nama' => 'Dana Ujian MP',   'jumlah' => 450000],
            'BR'  => ['kode' => 'DU-BR',  'nama' => 'Dana Ujian BR',   'jumlah' => 450000],
            'FKK' => ['kode' => 'DU-FKK', 'nama' => 'Dana Ujian FKK',  'jumlah' => 600000],
            'AKC' => ['kode' => 'DU-AKC', 'nama' => 'Dana Ujian AKC',  'jumlah' => 600000],
            'TSM' => ['kode' => 'DU-TSM', 'nama' => 'Dana Ujian TSM',  'jumlah' => 550000],
        ];

        foreach ($duPerJurusan as $kodeJur => $du) {
            $j = $jurusan->get($kodeJur);
            if (!$j) continue;

            JenisPembayaran::firstOrCreate(['kode' => $du['kode']], [
                'nama'             => $du['nama'],
                'kategori'         => 'du',
                'periode'          => 'semester',
                'jumlah'           => $du['jumlah'],
                'tahun_akademik_id'=> $tahunAktif->id,
                'jurusan_id'       => $j->id,
                'tingkat'          => null,
                'deskripsi'        => "Dana Ujian jurusan {$j->nama} per semester",
                'is_active'        => true,
            ]);
        }

        // ── Pembayaran Lainnya ────────────────────────────────────────────────
        JenisPembayaran::firstOrCreate(['kode' => 'SERAGAM'], [
            'nama'             => 'Seragam Sekolah',
            'kategori'         => 'seragam',
            'periode'          => 'sekali',
            'jumlah'           => 350000,
            'tahun_akademik_id'=> $tahunAktif->id,
            'jurusan_id'       => null,
            'tingkat'          => null,
            'deskripsi'        => 'Seragam OSIS, olahraga, dan batik',
            'is_active'        => true,
        ]);
    }
}
