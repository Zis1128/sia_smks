<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperadminSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'superadmin@smksislamypi2.sch.id'],
            [
                'name'      => 'Super Administrator',
                'password'  => Hash::make('password123'),
                'is_active' => true,
            ]
        );

        $user->assignRole('superadmin');

        // Demo accounts untuk testing
        $demoAccounts = [
            ['email' => 'guru@demo.test',      'name' => 'Budi Santoso, S.Pd',     'role' => 'guru'],
            ['email' => 'walikelas@demo.test',  'name' => 'Siti Rahayu, S.Pd',      'role' => 'wali_kelas'],
            ['email' => 'waka@demo.test',       'name' => 'Drs. Ahmad Fauzi',       'role' => 'waka_kurikulum'],
            ['email' => 'bendahara@demo.test',  'name' => 'Dewi Kurniawati, S.E',   'role' => 'bendahara'],
            ['email' => 'siswa@demo.test',      'name' => 'Muhammad Rizky',         'role' => 'siswa'],
            ['email' => 'ortu@demo.test',       'name' => 'Bapak Rizky',            'role' => 'orang_tua'],
        ];

        foreach ($demoAccounts as $account) {
            $u = User::firstOrCreate(
                ['email' => $account['email']],
                [
                    'name'      => $account['name'],
                    'password'  => Hash::make('password123'),
                    'is_active' => true,
                ]
            );
            $u->assignRole($account['role']);
        }
    }
}