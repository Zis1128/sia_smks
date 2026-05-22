<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            // Profil Sekolah
            ['key' => 'school_name',      'value' => 'SMKS Islam YPI 2 Way Jepara', 'group' => 'school',  'label' => 'Nama Sekolah'],
            ['key' => 'school_npsn',      'value' => '',               'group' => 'school',  'label' => 'NPSN'],
            ['key' => 'school_address',   'value' => 'Way Jepara, Lampung Timur', 'group' => 'school',  'label' => 'Alamat'],
            ['key' => 'school_phone',     'value' => '',               'group' => 'school',  'label' => 'No. Telepon'],
            ['key' => 'school_email',     'value' => '',               'group' => 'school',  'label' => 'Email Sekolah'],
            ['key' => 'school_website',   'value' => '',               'group' => 'school',  'label' => 'Website'],
            ['key' => 'school_logo',      'value' => '',               'group' => 'school',  'label' => 'Logo Sekolah'],
            ['key' => 'school_kepala',    'value' => '',               'group' => 'school',  'label' => 'Nama Kepala Sekolah'],

            // Absensi
            ['key' => 'absensi_jam_masuk',  'value' => '07:00', 'group' => 'absensi', 'label' => 'Batas Jam Masuk'],
            ['key' => 'absensi_jam_pulang', 'value' => '14:00', 'group' => 'absensi', 'label' => 'Jam Pulang'],
            ['key' => 'absensi_toleransi',  'value' => '15',    'group' => 'absensi', 'label' => 'Toleransi Terlambat (menit)'],
            ['key' => 'absensi_min_hadir',  'value' => '75',    'group' => 'absensi', 'label' => 'Minimal Kehadiran (%)'],

            // Pembayaran
            ['key' => 'payment_bank_name',    'value' => 'BSI',  'group' => 'payment', 'label' => 'Nama Bank'],
            ['key' => 'payment_bank_account', 'value' => '',     'group' => 'payment', 'label' => 'No. Rekening'],
            ['key' => 'payment_bank_holder',  'value' => '',     'group' => 'payment', 'label' => 'Atas Nama'],
            ['key' => 'payment_due_day',      'value' => '10',   'group' => 'payment', 'label' => 'Tanggal Jatuh Tempo SPP'],

            // Notifikasi
            ['key' => 'notif_wa_enabled',    'value' => '1',   'group' => 'notifikasi', 'label' => 'Aktifkan WA Notifikasi'],
            ['key' => 'notif_absensi_masuk', 'value' => '1',   'group' => 'notifikasi', 'label' => 'Notif Absensi Masuk'],
            ['key' => 'notif_absensi_pulang','value' => '1',   'group' => 'notifikasi', 'label' => 'Notif Absensi Pulang'],
            ['key' => 'notif_absensi_alfa',  'value' => '1',   'group' => 'notifikasi', 'label' => 'Notif Siswa Alfa'],
            ['key' => 'notif_tagihan',       'value' => '1',   'group' => 'notifikasi', 'label' => 'Notif Tagihan'],

            // Sistem
            ['key' => 'system_maintenance',  'value' => '0',   'group' => 'system', 'label' => 'Mode Maintenance'],
            ['key' => 'system_version',      'value' => '1.0.0', 'group' => 'system', 'label' => 'Versi Sistem'],

            // Tambah di array $defaults
            ['key' => 'color_primary',  'value' => '#2563eb', 'group' => 'appearance', 'label' => 'Warna Utama (Button/Aksen)'],
            ['key' => 'color_sidebar',  'value' => '#0f172a', 'group' => 'appearance', 'label' => 'Warna Sidebar'],
            ['key' => 'color_topbar',   'value' => '#ffffff', 'group' => 'appearance', 'label' => 'Warna Topbar'],
            ['key' => 'color_content',  'value' => '#f8fafc', 'group' => 'appearance', 'label' => 'Warna Background Konten'],
            ['key' => 'color_text',     'value' => '#0f172a', 'group' => 'appearance', 'label' => 'Warna Teks Utama'],
        ];

        foreach ($defaults as $s) {
            Setting::firstOrCreate(
                ['key' => $s['key']],
                ['value' => $s['value'], 'group' => $s['group'], 'label' => $s['label']]
            );
        }
    }
}
