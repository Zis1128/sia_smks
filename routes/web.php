<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\PasswordController;
use App\Http\Controllers\ProfileController;
//use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Superadmin\SiswaController;
use App\Http\Controllers\Superadmin\AlumniController;
use App\Http\Controllers\Superadmin\ImportSiswaController;
use App\Http\Controllers\Superadmin\PengumumanController;
use App\Http\Controllers\PengumumanPublicController;
use App\Http\Controllers\Superadmin\TahunAkademikController;
use App\Http\Controllers\Superadmin\JurusanController;
use App\Http\Controllers\Superadmin\KelasController;
use App\Http\Controllers\Superadmin\UserController;
use App\Http\Controllers\Superadmin\MataPelajaranController;
use App\Http\Controllers\Superadmin\JadwalPelajaranController;
use App\Http\Controllers\Superadmin\RfidKartuController;
use App\Http\Controllers\Superadmin\FingerspotDeviceController;
use App\Http\Controllers\Superadmin\FingerspotLogController;
use App\Http\Controllers\Superadmin\AbsensiSiswaController;
use App\Http\Controllers\Superadmin\AbsensiGuruController;
use App\Http\Controllers\Superadmin\IzinAbsensiController;
use App\Http\Controllers\Superadmin\SettingController;
use App\Http\Controllers\Guru\DashboardController as GuruDashboardController;
use App\Http\Controllers\Guru\WaliKelasController;
use App\Http\Controllers\Guru\WakaController;
use App\Http\Controllers\Superadmin\WaLogController;
use App\Http\Controllers\Superadmin\LaporanAbsensiController;
use App\Http\Controllers\Superadmin\JenisPembayaranController;
use App\Http\Controllers\Superadmin\TagihanController;
use App\Http\Controllers\Bendahara\DashboardController as BendaharaDashboardController;
use App\Http\Controllers\Bendahara\PembayaranController;
use App\Http\Controllers\Bendahara\VerifikasiController;
use App\Http\Controllers\Bendahara\ReminderController;
use App\Http\Controllers\Bendahara\LaporanKeuanganController;
use App\Http\Controllers\Siswa\DashboardController as SiswaDashboardController;
use App\Http\Controllers\Siswa\TagihanController as SiswaTagihanController;
use App\Http\Controllers\Siswa\PembayaranController as SiswaPembayaranController;
use App\Http\Controllers\Siswa\AbsensiController as SiswaAbsensiController;
use App\Http\Controllers\Siswa\MidtransController;
use App\Http\Controllers\OrangTua\DashboardController as OrangTuaDashboardController;
use App\Http\Controllers\OrangTua\TagihanController as OrangTuaTagihanController;
use App\Http\Controllers\MidtransWebhookController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Superadmin\DashboardController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    if (!auth()->check()) {
        return redirect()->route('login');
    }
    $role = auth()->user()->getRoleNames()->first();
    return match($role) {
        'superadmin'     => redirect()->route('superadmin.dashboard'),
        'guru'           => redirect()->route('guru.dashboard'),
        'wali_kelas'     => redirect()->route('guru.wali-kelas'),
        'waka_kurikulum' => redirect()->route('waka.dashboard'),
        'bendahara'      => redirect()->route('bendahara.dashboard'),
        'siswa'          => redirect()->route('siswa.dashboard'),
        'orang_tua'      => redirect()->route('orang-tua.dashboard'),
        default          => redirect()->route('login'),
    };
});

Route::middleware('guest')->group(function () {
    Route::get('login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('login', [AuthController::class, 'login']);
    Route::get('forgot-password', [PasswordController::class, 'showForgot'])->name('password.request');
    Route::post('forgot-password', [PasswordController::class, 'sendResetLink'])->name('password.email');
    Route::get('reset-password/{token}', [PasswordController::class, 'showReset'])->name('password.reset');
    Route::post('reset-password', [PasswordController::class, 'resetPassword'])->name('password.store');
});

Route::middleware('auth')->group(function () {
    Route::get('pengumuman', [PengumumanPublicController::class, 'index'])->name('pengumuman.index');
    Route::post('logout', [AuthController::class, 'logout'])->name('logout');

    // Role Superadmin
    Route::middleware('role:superadmin')->prefix('superadmin')->name('superadmin.')->group(function () {
        Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');


        // Alumni
    Route::get('alumni',                [AlumniController::class, 'index'])->name('alumni.index');
    Route::post('alumni',               [AlumniController::class, 'store'])->name('alumni.store');
    Route::post('alumni/import',        [AlumniController::class, 'importFromSiswa'])->name('alumni.import');
    Route::get('alumni/siswa-lulus',    [AlumniController::class, 'getSiswaLulus'])->name('alumni.siswa-lulus');
    Route::get('alumni/export-pdf',     [AlumniController::class, 'exportPdf'])->name('alumni.export-pdf');
    Route::get('alumni/export-excel',   [AlumniController::class, 'exportExcel'])->name('alumni.export-excel');
    Route::get('alumni/preview-kelulusan',   [AlumniController::class, 'previewKelulusan'])->name('alumni.preview-kelulusan');
Route::post('alumni/proses-kelulusan',   [AlumniController::class, 'prosesKelulusan'])->name('alumni.proses-kelulusan');
    Route::patch('alumni/{alumni}',     [AlumniController::class, 'update'])->name('alumni.update');
    Route::delete('alumni/{alumni}',    [AlumniController::class, 'destroy'])->name('alumni.destroy');

        // Data Siswa
    Route::get('siswa',                [SiswaController::class, 'index'])->name('siswa.index');
    Route::patch('siswa/{siswa}',      [SiswaController::class, 'update'])->name('siswa.update');
    Route::delete('siswa/{siswa}/ortu/{orangTua}', [SiswaController::class, 'destroyOrtu'])->name('siswa.ortu.destroy');
    Route::get('siswa/export-pdf',     [SiswaController::class, 'exportPdf'])->name('siswa.export-pdf');
    Route::get('siswa/export-excel',   [SiswaController::class, 'exportExcel'])->name('siswa.export-excel');
        
        // Import Siswa
    Route::get('import-siswa',          [ImportSiswaController::class, 'index'])->name('import-siswa.index');
    Route::post('import-siswa',         [ImportSiswaController::class, 'import'])->name('import-siswa.import');
    Route::get('import-siswa/template', [ImportSiswaController::class, 'download'])->name('import-siswa.template');
    Route::get('import-siswa/result',   [ImportSiswaController::class, 'result'])->name('import-siswa.result');
        
    // Settings
    Route::get('settings',                        [SettingController::class, 'index'])->name('settings.index');
    Route::post('settings/school',                [SettingController::class, 'updateSchool'])->name('settings.school');
    Route::post('settings/absensi',               [SettingController::class, 'updateAbsensi'])->name('settings.absensi');
    Route::post('settings/payment',               [SettingController::class, 'updatePayment'])->name('settings.payment');
    Route::post('settings/notifikasi',            [SettingController::class, 'updateNotifikasi'])->name('settings.notifikasi');
    Route::post('settings/clear-cache',           [SettingController::class, 'clearCache'])->name('settings.clear-cache');
    Route::post('settings/toggle-maintenance',    [SettingController::class, 'toggleMaintenance'])->name('settings.maintenance');
    Route::post('settings/appearance', [SettingController::class, 'updateAppearance']);
    Route::post('settings/sosmed', [SettingController::class, 'updateSosmed'])->name('settings.sosmed');
    // Jurusan
    Route::resource('jurusan', JurusanController::class)->except(['create','edit','show']);
        Route::patch('jurusan/{jurusan}/toggle-status', [JurusanController::class, 'toggleStatus'])
         ->name('jurusan.toggle-status');

    // Tahun Akademik
    Route::resource('tahun-akademik', TahunAkademikController::class)
         ->except(['create', 'edit', 'show']);
    Route::patch('tahun-akademik/{tahun_akademik}/set-aktif',
     [TahunAkademikController::class, 'setAktif'])
        ->name('tahun-akademik.set-aktif');

    // Kelas
    Route::post('kelas/generate', [KelasController::class, 'generateKelas'])->name('kelas.generate');
        // ✅ Sesudah — paksa parameter jadi {kelas}
    Route::resource('kelas', KelasController::class)
    ->except(['create','edit','show'])
    ->parameters(['kelas' => 'kelas']);
    
    // Users
    Route::get('users', [UserController::class, 'index'])->name('users.index');
    Route::post('users', [UserController::class, 'store'])->name('users.store');
    Route::post('users/bulk-delete', [UserController::class, 'bulkDestroy'])->name('users.bulk-delete');
    Route::patch('users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::patch('users/{user}/toggle', [UserController::class, 'toggleStatus'])->name('users.toggle');
    Route::post('users/{user}/assign-kelas', [UserController::class, 'assignKelas'])->name('users.assign-kelas');
            
    // Mata Pelajaran
    Route::resource('mapel', MataPelajaranController::class)->except(['create','edit','show']);
    Route::patch('mapel/{mata_pelajaran}/toggle-status', [MataPelajaranController::class, 'toggleStatus'])
     ->name('mapel.toggle-status');

    // Jadwal Pelajaran
    Route::post('jadwal/copy', [JadwalPelajaranController::class, 'copyJadwal'])
        ->name('jadwal.copy');
    Route::resource('jadwal', JadwalPelajaranController::class)
         ->except(['create','edit','show']);

    // RFID Kartu
    Route::resource('rfid', RfidKartuController::class)->except(['create','edit','show']);
    Route::patch('rfid/{rfid_kartu}/hilang', [RfidKartuController::class, 'laporKehilangan'])
     ->name('rfid.hilang');
     Route::post('rfid/poll-device', [RfidKartuController::class, 'pollDevice'])->name('rfid.poll');

    // Fingerspot Device
    // Tambahkan di grup devices
    Route::post('devices/push-users-all', [FingerspotDeviceController::class, 'pushUsersAll'])
        ->name('devices.push-users-all');
    Route::post('devices/{device}/push-users', [FingerspotDeviceController::class, 'pushUsers'])
        ->name('devices.push-users');
    Route::resource('devices', FingerspotDeviceController::class)
     ->except(['create','edit','show']);
    Route::patch('devices/{device}/toggle-active', [FingerspotDeviceController::class, 'toggleActive'])
        ->name('devices.toggle-active');
    Route::post('devices/{device}/ping', [FingerspotDeviceController::class, 'pingDevice'])
        ->name('devices.ping');
    Route::post('devices/{device}/sync', [FingerspotDeviceController::class, 'syncNow'])
        ->name('devices.sync');

    // Fingerprint - push user per user
    Route::get('fingerprint',          [\App\Http\Controllers\Superadmin\FingerprintController::class, 'index'])->name('fingerprint.index');
    Route::post('fingerprint/push-user',[\App\Http\Controllers\Superadmin\FingerprintController::class, 'pushUser'])->name('fingerprint.push-user');
    Route::post('fingerprint/push-all', [\App\Http\Controllers\Superadmin\FingerprintController::class, 'pushAll'])->name('fingerprint.push-all');
        
    // Fingerspot Logs
    Route::get('fingerspot-log', [FingerspotLogController::class, 'index'])->name('fingerspot-log.index');
    Route::post('fingerspot-log/process-all', [FingerspotLogController::class, 'processAll'])->name('fingerspot-log.process-all');
    Route::post('fingerspot-log/sync', [FingerspotLogController::class, 'syncManual'])->name('fingerspot-log.sync');
    
    // Absensi Siswa
    Route::prefix('absensi-siswa')->name('absensi-siswa.')->group(function () {
    Route::get('/',              [AbsensiSiswaController::class, 'index'])->name('index');
    Route::post('/',             [AbsensiSiswaController::class, 'store'])->name('store');
    Route::patch('{absensi}',    [AbsensiSiswaController::class, 'update'])->name('update');
    Route::post('mark-alfa',     [AbsensiSiswaController::class, 'markAlfaSekarang'])->name('mark-alfa');
    Route::post('generate-all',  [AbsensiSiswaController::class, 'generateAll'])->name('generate-all');
    });

    // Absensi Guru
    Route::prefix('absensi-guru')->name('absensi-guru.')->group(function () {
    Route::get('/',           [AbsensiGuruController::class, 'index'])->name('index');
    Route::post('/',          [AbsensiGuruController::class, 'store'])->name('store');
    Route::patch('{absensiGuru}', [AbsensiGuruController::class, 'update'])->name('update');
    Route::post('mark-alfa',  [AbsensiGuruController::class, 'markAlfaGuru'])->name('mark-alfa');
    });

    // Izin Absensi
    Route::prefix('izin-absensi')->name('izin-absensi.')->group(function () {
    Route::get('/',                    [IzinAbsensiController::class, 'index'])->name('index');
    Route::post('/',                   [IzinAbsensiController::class, 'store'])->name('store');
    Route::patch('{izin}/approve',     [IzinAbsensiController::class, 'approve'])->name('approve');
    Route::patch('{izin}/reject',      [IzinAbsensiController::class, 'reject'])->name('reject');
    Route::delete('{izin}',            [IzinAbsensiController::class, 'destroy'])->name('destroy');
    });

    // WA Log
    Route::prefix('wa-log')->name('wa-log.')->group(function () {
    Route::get('/',                [WaLogController::class, 'index'])->name('index');
    Route::post('/test',           [WaLogController::class, 'testSend'])->name('test');
    Route::post('/clear-old',      [WaLogController::class, 'clearOld'])->name('clear-old');
    Route::post('{waLog}/resend',  [WaLogController::class, 'resend'])->name('resend');
    Route::delete('{waLog}',       [WaLogController::class, 'destroy'])->name('destroy');
    });

    // Laporan Absensi
    Route::prefix('laporan-absensi')->name('laporan-absensi.')->group(function () {
    Route::get('/',              [LaporanAbsensiController::class, 'index'])->name('index');
    Route::get('/preview',       [LaporanAbsensiController::class, 'preview'])->name('preview');
    Route::get('/export-excel',  [LaporanAbsensiController::class, 'exportExcel'])->name('export-excel');
    Route::get('/export-pdf',    [LaporanAbsensiController::class, 'exportPdf'])->name('export-pdf');
    });

    // Jenis Pembayaran
    Route::resource('jenis-pembayaran', JenisPembayaranController::class)
     ->except(['create', 'edit', 'show']);
    Route::patch('jenis-pembayaran/{jenisPembayaran}/toggle',
     [JenisPembayaranController::class, 'toggleStatus'])
     ->name('jenis-pembayaran.toggle');

    // Tagihan
    Route::prefix('tagihan')->name('tagihan.')->group(function () {
    Route::get('/',                  [TagihanController::class, 'index'])->name('index');
    Route::patch('{tagihan}',        [TagihanController::class, 'update'])->name('update');
    Route::delete('{tagihan}',       [TagihanController::class, 'destroy'])->name('destroy');
    Route::post('generate-spp',      [TagihanController::class, 'generateSPP'])->name('generate-spp');
    Route::post('generate',          [TagihanController::class, 'generateTagihan'])->name('generate');
    });

    // Pengumuman
    Route::resource('pengumuman', PengumumanController::class)->except(['create','edit','show']);
    Route::post('pengumuman/{pengumuman}/publish',   [PengumumanController::class, 'publish'])->name('pengumuman.publish');
    Route::post('pengumuman/{pengumuman}/broadcast', [PengumumanController::class, 'broadcast'])->name('pengumuman.broadcast');


    });

        // ── Grup GURU ────────────────────────────────────────────────────────
        Route::middleware('role:guru|wali_kelas|waka_kurikulum|superadmin')
            ->prefix('guru')->name('guru.')->group(function () {

        Route::get('dashboard',       [GuruDashboardController::class, 'index'])->name('dashboard');
        Route::get('jadwal-mengajar', [\App\Http\Controllers\Guru\JadwalMengajarController::class, 'index'])->name('jadwal-mengajar');
        Route::get('absensi',         [\App\Http\Controllers\Guru\AbsensiSayaController::class, 'index'])->name('absensi');

        Route::get('wali-kelas', [WaliKelasController::class, 'index'])->name('wali-kelas');
        Route::patch('wali-kelas/izin/{izinAbsensi}', [WaliKelasController::class, 'approveIzin'])->name('wali-kelas.izin');
        
        // Dalam grup guru
        Route::get('nilai',       [\App\Http\Controllers\Guru\NilaiController::class, 'index'])->name('nilai');
        Route::get('nilai/input', [\App\Http\Controllers\Guru\NilaiController::class, 'inputNilai'])->name('nilai.input');
        Route::post('nilai',      [\App\Http\Controllers\Guru\NilaiController::class, 'store'])->name('nilai.store');
        Route::post('nilai/bulk', [\App\Http\Controllers\Guru\NilaiController::class, 'storeBulk'])->name('nilai.bulk');

        });

        // ── Grup WALI KELAS — terpisah dari guru ─────────────────────────────
        Route::middleware('role:guru|wali_kelas|waka_kurikulum|superadmin')
            ->prefix('wali-kelas')->name('wali-kelas.')->group(function () {

        Route::get('absensi', [\App\Http\Controllers\Guru\WaliKelas\AbsensiKelasController::class, 'index'])->name('absensi');
        Route::get('izin',    [\App\Http\Controllers\Guru\WaliKelas\IzinKelasController::class, 'index'])->name('izin');
        Route::get('laporan', [\App\Http\Controllers\Guru\WaliKelas\LaporanAbsensiController::class, 'index'])->name('laporan');
        
        // Dalam grup wali-kelas
        Route::get('nilai',              [\App\Http\Controllers\Guru\LegerNilaiController::class, 'index'])->name('nilai');
        Route::post('nilai/finalize',    [\App\Http\Controllers\Guru\LegerNilaiController::class, 'finalize'])->name('nilai.finalize');
        
        Route::get('nilai/export-pdf', [\App\Http\Controllers\Guru\ExportLegerController::class, 'exportPdf'])
        ->name('nilai.export-pdf');

        });

        // ── Grup WAKA KURIKULUM ──
        Route::middleware('role:waka_kurikulum|superadmin')
        ->prefix('waka')->name('waka.')->group(function () {

        Route::get('dashboard', [WakaController::class, 'index'])->name('dashboard');

        Route::get('mapel',  [\App\Http\Controllers\Superadmin\MataPelajaranController::class,  'index'])->name('mapel');
        Route::get('jadwal', [\App\Http\Controllers\Superadmin\JadwalPelajaranController::class, 'index'])->name('jadwal');
        Route::get('kelas',  [\App\Http\Controllers\Superadmin\KelasController::class,           'index'])->name('kelas');

        Route::get('absensi/siswa',   [\App\Http\Controllers\Superadmin\AbsensiSiswaController::class, 'index'])->name('absensi.siswa');
        Route::get('absensi/guru',    [\App\Http\Controllers\Superadmin\AbsensiGuruController::class,  'index'])->name('absensi.guru');
        Route::get('absensi/laporan', [\App\Http\Controllers\Superadmin\LaporanAbsensiController::class, 'index'])->name('absensi.laporan');

        // route dinamis {absensi}
        Route::post('absensi/siswa/mark-alfa',    [\App\Http\Controllers\Superadmin\AbsensiSiswaController::class, 'markAlfaSekarang'])->name('absensi.siswa.mark-alfa');
        Route::post('absensi/siswa/generate-all', [\App\Http\Controllers\Superadmin\AbsensiSiswaController::class, 'generateAll'])->name('absensi.siswa.generate-all');
        Route::post('absensi/siswa',              [\App\Http\Controllers\Superadmin\AbsensiSiswaController::class, 'store'])->name('absensi.siswa.store');
        Route::patch('absensi/siswa/{absensi}',   [\App\Http\Controllers\Superadmin\AbsensiSiswaController::class, 'update'])->name('absensi.siswa.update');
        
        // Absensi Guru — aksi
        Route::post('absensi/guru/mark-alfa',  [\App\Http\Controllers\Superadmin\AbsensiGuruController::class, 'markAlfaGuru'])->name('absensi.guru.mark-alfa');
        Route::post('absensi/guru',            [\App\Http\Controllers\Superadmin\AbsensiGuruController::class, 'store'])->name('absensi.guru.store');
        Route::patch('absensi/guru/{absensiGuru}', [\App\Http\Controllers\Superadmin\AbsensiGuruController::class, 'update'])->name('absensi.guru.update');
            });

    // Route::middleware('role:guru|wali_kelas')->prefix('guru')->name('guru.')->group(function () {
    //     Route::get('dashboard', [DashboardController::class, 'guru'])->name('dashboard');
    // });

    // Route::middleware('role:wali_kelas')->prefix('wali-kelas')->name('wali-kelas.')->group(function () {
    //     Route::get('dashboard', [DashboardController::class, 'waliKelas'])->name('dashboard');
    // });

    // Route::middleware('role:waka_kurikulum')->prefix('waka')->name('waka.')->group(function () {
    //     Route::get('dashboard', [DashboardController::class, 'waka'])->name('dashboard');
    // });

    // Role Bendahara
    Route::middleware('role:bendahara|superadmin')
    ->prefix('bendahara')->name('bendahara.')->group(function () {
    Route::get('dashboard', [BendaharaDashboardController::class, 'index'])->name('dashboard');

    // Pembayaran
    Route::get('pembayaran',          [PembayaranController::class, 'index'])->name('pembayaran.index');
    Route::get('pembayaran/buat',     [PembayaranController::class, 'create'])->name('pembayaran.create');
    Route::post('pembayaran',         [PembayaranController::class, 'store'])->name('pembayaran.store');
    Route::get('pembayaran/{pembayaran}', [PembayaranController::class, 'show'])->name('pembayaran.show');
    Route::delete('pembayaran/{pembayaran}', [PembayaranController::class, 'destroy'])->name('pembayaran.destroy');
  
    // Jenis Pembayaran
    Route::get('jenis', [\App\Http\Controllers\Superadmin\JenisPembayaranController::class, 'index'])->name('jenis.index');
    Route::post('jenis', [\App\Http\Controllers\Superadmin\JenisPembayaranController::class, 'store'])->name('jenis.store');
    Route::patch('jenis/{jenis_pembayaran}', [\App\Http\Controllers\Superadmin\JenisPembayaranController::class, 'update'])->name('jenis.update');
    Route::delete('jenis/{jenis_pembayaran}', [\App\Http\Controllers\Superadmin\JenisPembayaranController::class, 'destroy'])->name('jenis.destroy');

    // Generate Tagihan
    Route::get('generate', [\App\Http\Controllers\Superadmin\TagihanController::class, 'index'])->name('generate.index');
    Route::post('generate/generate', [\App\Http\Controllers\Superadmin\TagihanController::class, 'generate'])->name('generate.generate');
    Route::post('generate/generate-spp', [\App\Http\Controllers\Superadmin\TagihanController::class, 'generateSpp'])->name('generate.spp');
    
    // Verifikasi transfer
    Route::get('verifikasi',                    [VerifikasiController::class, 'index'])->name('verifikasi.index');
    Route::patch('verifikasi/{pembayaran}/verify', [VerifikasiController::class, 'verify'])->name('verifikasi.verify');
    Route::patch('verifikasi/{pembayaran}/reject', [VerifikasiController::class, 'reject'])->name('verifikasi.reject');
    
    // Pengingat Pembayaran
    Route::prefix('reminder')->name('reminder.')->group(function () {
    Route::get('/',           [ReminderController::class, 'index'])->name('index');
    Route::post('manual',     [ReminderController::class, 'sendManual'])->name('manual');
    Route::post('kelas',      [ReminderController::class, 'sendKelas'])->name('kelas');
    Route::post('jatuh-tempo',[ReminderController::class, 'sendJatuhTempo'])->name('jatuh-tempo');
    Route::post('terlambat',  [ReminderController::class, 'sendTerlambat'])->name('terlambat');
    });

    // Laporan Keuangan
    Route::get('laporan-keuangan',              [LaporanKeuanganController::class, 'index'])->name('laporan-keuangan.index');
    Route::get('laporan-keuangan/export-excel', [LaporanKeuanganController::class, 'exportExcel'])->name('laporan-keuangan.excel');
    Route::get('laporan-keuangan/export-pdf',   [LaporanKeuanganController::class, 'exportPdf'])->name('laporan-keuangan.pdf');
        });

    // Role Siswa
    Route::middleware('role:siswa')->prefix('siswa')->name('siswa.')->group(function () {
    Route::get('dashboard', [SiswaDashboardController::class, 'index'])->name('dashboard');
    Route::get('absensi',   [SiswaAbsensiController::class, 'index'])->name('absensi');
    Route::get('tagihan',   [SiswaTagihanController::class, 'index'])->name('tagihan'); // ← tambah ini
    Route::post('pembayaran/transfer', [SiswaPembayaranController::class, 'store'])->name('pembayaran.transfer');
    // Di grup role:siswa
    Route::post('pembayaran/midtrans/checkout', [MidtransController::class, 'checkout'])->name('pembayaran.midtrans.checkout');
    Route::get('pembayaran/midtrans/finish',    [MidtransController::class, 'finish'])->name('pembayaran.midtrans.finish');
    // Dalam grup siswa
    Route::get('jadwal', [\App\Http\Controllers\Siswa\JadwalController::class, 'index'])
        ->name('jadwal');
    Route::get('pembayaran', [\App\Http\Controllers\Siswa\PembayaranController::class, 'index'])
        ->name('pembayaran.index');
    Route::get('pembayaran', [\App\Http\Controllers\Siswa\PembayaranController::class, 'riwayat'])
    ->name('pembayaran.riwayat');
    });

   

    // Role Orang Tua
    Route::middleware('role:orang_tua')
    ->prefix('orang-tua')->name('orang-tua.')->group(function () {
    Route::get('dashboard', [OrangTuaDashboardController::class, 'index'])->name('dashboard');
    Route::get('absensi',    [\App\Http\Controllers\OrangTua\AbsensiAnakController::class, 'index'])->name('absensi');
    Route::get('pembayaran', [\App\Http\Controllers\OrangTua\PembayaranController::class,  'index'])->name('pembayaran');
    Route::get('tagihan',   [OrangTuaTagihanController::class, 'index'])->name('tagihan');
    Route::get('nilai', [\App\Http\Controllers\OrangTua\NilaiController::class, 'index'])
    ->name('nilai');
   
    });

    // Notifications
    Route::prefix('notifications')->group(function () {
    Route::get('/',            [NotificationController::class, 'all'])->name('notifications.page');   // Halaman Inertia
    Route::get('/fetch',       [NotificationController::class, 'index'])->name('notifications.index'); // JSON untuk dropdown
    Route::patch('{id}/read',  [NotificationController::class, 'markRead'])->name('notifications.read');
    Route::patch('read-all',   [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
    Route::delete('{id}',      [NotificationController::class, 'destroy'])->name('notifications.destroy');
    });

    // Profile
    Route::prefix('profile')->name('profile.')->group(function () {
    Route::get('/',         [ProfileController::class, 'index'])->name('index');
    Route::post('account',  [ProfileController::class, 'updateAccount'])->name('account');
    Route::post('password', [ProfileController::class, 'updatePassword'])->name('password');
    Route::post('photo',    [ProfileController::class, 'updatePhoto'])->name('photo');
    Route::post('detail',   [ProfileController::class, 'updateProfile'])->name('detail');
});
});

// Webhook — di luar semua middleware auth (public route)
Route::post('midtrans/webhook', [MidtransWebhookController::class, 'handle'])
     ->name('midtrans.webhook')
     ->withoutMiddleware(['auth', 'verified']);

     