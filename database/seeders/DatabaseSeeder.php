<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            SuperadminSeeder::class,
            JurusanSeeder::class,
            TahunAkademikSeeder::class,
            KelasSeeder::class,
            UserSeeder::class,
            MataPelajaranSeeder::class,
            JadwalPelajaranSeeder::class,
            FingerspotSeeder::class,
            JenisPembayaranSeeder::class,
        ]);
    }
}