<?php

namespace Database\Seeders;

use App\Models\FingerspotDevice;
use Illuminate\Database\Seeder;

class FingerspotDeviceSeeder extends Seeder
{
    public function run(): void
    {
        $devices = [
            [
                'nama_device' => 'Alat Absen Pintu Utama',
                'device_sn'   => 'REVO-001',
                'model'       => 'Revo W-202BNC',
                'lokasi'      => 'Pintu Utama / Gerbang Sekolah',
                'ip_address'  => '192.168.1.100',
                'status'      => 'offline',
                'is_active'   => true,
                'keterangan'  => 'Alat utama absensi siswa dan guru',
            ],
            [
                'nama_device' => 'Alat Absen Ruang Guru',
                'device_sn'   => 'REVO-002',
                'model'       => 'Revo W-202BNC',
                'lokasi'      => 'Ruang Guru / Kantor',
                'ip_address'  => '192.168.1.101',
                'status'      => 'offline',
                'is_active'   => true,
                'keterangan'  => 'Khusus absensi guru dan staff',
            ],
        ];

        foreach ($devices as $d) {
            FingerspotDevice::firstOrCreate(
                ['device_sn' => $d['device_sn']],
                $d
            );
        }
    }
}
