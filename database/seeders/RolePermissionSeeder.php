<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $roles = [
            'superadmin',
            'guru',
            'wali_kelas',
            'waka_kurikulum',
            'bendahara',
            'siswa',
            'orang_tua',
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
        }

        $permissions = [
            // User management
            'user.view', 'user.create', 'user.edit', 'user.delete',
            // Jurusan
            'jurusan.view', 'jurusan.create', 'jurusan.edit', 'jurusan.delete',
            // Kelas
            'kelas.view', 'kelas.create', 'kelas.edit', 'kelas.delete',
            // Mata pelajaran
            'mapel.view', 'mapel.create', 'mapel.edit', 'mapel.delete',
            // Jadwal
            'jadwal.view', 'jadwal.create', 'jadwal.edit', 'jadwal.delete',
            // Absensi
            'absensi.view', 'absensi.input', 'absensi.edit', 'absensi.export',
            // Pembayaran
            'pembayaran.view', 'pembayaran.create', 'pembayaran.verify', 'pembayaran.export',
            // Tagihan
            'tagihan.view', 'tagihan.generate', 'tagihan.edit',
            // Laporan
            'laporan.absensi', 'laporan.keuangan', 'laporan.akademik',
            // Pengumuman
            'pengumuman.view', 'pengumuman.create', 'pengumuman.edit', 'pengumuman.delete',
            // Pengaturan
            'pengaturan.view', 'pengaturan.edit',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        // Superadmin mendapat semua permission
        Role::findByName('superadmin')->syncPermissions(Permission::all());

        // Guru
        Role::findByName('guru')->syncPermissions([
            'absensi.view', 'jadwal.view', 'pengumuman.view',
        ]);

        // Wali Kelas
        Role::findByName('wali_kelas')->syncPermissions([
            'absensi.view', 'absensi.input', 'absensi.edit', 'absensi.export',
            'jadwal.view', 'pengumuman.view', 'pengumuman.create',
            'laporan.absensi',
        ]);

        // Waka Kurikulum
        Role::findByName('waka_kurikulum')->syncPermissions([
            'absensi.view', 'absensi.export',
            'jadwal.view', 'jadwal.create', 'jadwal.edit', 'jadwal.delete',
            'mapel.view', 'mapel.create', 'mapel.edit', 'mapel.delete',
            'kelas.view', 'kelas.create', 'kelas.edit',
            'laporan.absensi', 'laporan.akademik',
            'pengumuman.view', 'pengumuman.create', 'pengumuman.edit',
        ]);

        // Bendahara
        Role::findByName('bendahara')->syncPermissions([
            'pembayaran.view', 'pembayaran.create', 'pembayaran.verify', 'pembayaran.export',
            'tagihan.view', 'tagihan.generate', 'tagihan.edit',
            'laporan.keuangan',
        ]);

        // Siswa
        Role::findByName('siswa')->syncPermissions([
            'absensi.view', 'jadwal.view', 'tagihan.view',
            'pembayaran.view', 'pengumuman.view',
        ]);

        // Orang Tua
        Role::findByName('orang_tua')->syncPermissions([
            'absensi.view', 'tagihan.view', 'pembayaran.view', 'pengumuman.view',
        ]);
    }
}