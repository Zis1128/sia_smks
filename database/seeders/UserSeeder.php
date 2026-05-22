<?php

namespace Database\Seeders;

use App\Models\Guru;
use App\Models\Jurusan;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // ── Guru demo ────────────────────────────────────────────────────────
        $guruData = [
            ['name' => 'Budi Santoso, S.Pd',    'email' => 'budi@smks.test',    'nip' => '198501012010011001', 'jabatan' => 'Guru Mata Pelajaran', 'role' => 'guru'],
            ['name' => 'Siti Rahayu, S.Pd',     'email' => 'siti@smks.test',    'nip' => '198703052012012002', 'jabatan' => 'Wali Kelas XI AKL 1', 'role' => 'wali_kelas'],
            ['name' => 'Drs. Ahmad Fauzi',       'email' => 'ahmad@smks.test',   'nip' => '197506071999031003', 'jabatan' => 'Waka Kurikulum',      'role' => 'waka_kurikulum'],
            ['name' => 'Dewi Kurniawati, S.E',   'email' => 'dewi@smks.test',    'nip' => '198902142015042004', 'jabatan' => 'Bendahara Sekolah',   'role' => 'bendahara'],
            ['name' => 'Rina Susanti, S.Pd',     'email' => 'rina@smks.test',    'nip' => '199001252018012005', 'jabatan' => 'Guru Mata Pelajaran', 'role' => 'guru'],
            ['name' => 'Hendra Wijaya, S.Kom',   'email' => 'hendra@smks.test',  'nip' => '198811302016011006', 'jabatan' => 'Guru TIK',            'role' => 'guru'],
        ];

        foreach ($guruData as $g) {
            $user = User::firstOrCreate(
                ['email' => $g['email']],
                [
                    'name'      => $g['name'],
                    'password'  => Hash::make('password123'),
                    'is_active' => true,
                ]
            );

            if (!$user->hasRole($g['role'])) {
                $user->assignRole($g['role']);
            }

            Guru::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'nip'          => $g['nip'],
                    'nama_lengkap' => $g['name'],
                    'jabatan'      => $g['jabatan'],
                    'jenis_kelamin'=> 'L',
                    'status'       => 'aktif',
                ]
            );
        }

        // ── Siswa demo ───────────────────────────────────────────────────────
        $jurusan = Jurusan::all()->keyBy('kode');
        $kelas   = Kelas::all()->keyBy('nama');

        $siswaData = [
            ['name' => 'Muhammad Rizky',  'email' => 'rizky@smks.test',  'nis' => '2023001', 'kelas' => 'XI AKL 1', 'jurusan' => 'AKL', 'jk' => 'L'],
            ['name' => 'Siti Aminah',     'email' => 'aminah@smks.test', 'nis' => '2023002', 'kelas' => 'X MP 1',   'jurusan' => 'MP',  'jk' => 'P'],
            ['name' => 'Budi Santosa',    'email' => 'budis@smks.test',  'nis' => '2022001', 'kelas' => 'XII TSM 1','jurusan' => 'TSM', 'jk' => 'L'],
            ['name' => 'Dewi Lestari',    'email' => 'lestari@smks.test','nis' => '2023003', 'kelas' => 'X FKK 1',  'jurusan' => 'FKK', 'jk' => 'P'],
            ['name' => 'Ahmad Fauzan',    'email' => 'fauzan@smks.test', 'nis' => '2023004', 'kelas' => 'XI BR 1',  'jurusan' => 'BR',  'jk' => 'L'],
            ['name' => 'Nur Azizah',      'email' => 'azizah@smks.test', 'nis' => '2022002', 'kelas' => 'XII AKL 1','jurusan' => 'AKL', 'jk' => 'P'],
            ['name' => 'Riko Pratama',    'email' => 'riko@smks.test',   'nis' => '2024001', 'kelas' => 'X TSM 1',  'jurusan' => 'TSM', 'jk' => 'L'],
            ['name' => 'Fitri Handayani', 'email' => 'fitri@smks.test',  'nis' => '2023005', 'kelas' => 'XI AKC 1', 'jurusan' => 'AKC', 'jk' => 'P'],
        ];

        foreach ($siswaData as $s) {
            $user = User::firstOrCreate(
                ['email' => $s['email']],
                [
                    'name'      => $s['name'],
                    'password'  => Hash::make('password123'),
                    'is_active' => true,
                ]
            );

            if (!$user->hasRole('siswa')) {
                $user->assignRole('siswa');
            }

            $kelasModel   = $kelas->get($s['kelas']);
            $jurusanModel = $jurusan->get($s['jurusan']);

            if (!$jurusanModel) continue;

            Siswa::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'nis'          => $s['nis'],
                    'nama_lengkap' => $s['name'],
                    'kelas_id'     => $kelasModel?->id,
                    'jurusan_id'   => $jurusanModel->id,
                    'jenis_kelamin'=> $s['jk'],
                    'status'       => 'aktif',
                ]
            );
        }
    }
}
