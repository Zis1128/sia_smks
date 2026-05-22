<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\JadwalPelajaran;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Carbon\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user       = auth()->user();
        if ($user->hasRole('waka_kurikulum')) {
        return app(WakaController::class)->index();
    }
        $guru       = $user->guru;
        $tahunAktif = TahunAkademik::getAktif();
        $today      = now();
        $hariIni    = $today->locale('id')->dayName; // Senin, Selasa, dst

        // ── Jadwal mengajar hari ini ──────────────────────────────────────────
        $jadwalHariIni = JadwalPelajaran::with(['mataPelajaran', 'kelas.jurusan'])
            ->where('guru_id', $user->id)
            ->where('hari', $hariIni)
            ->orderBy('jam_mulai')
            ->get()
            ->map(fn($j) => [
                'id'          => $j->id,
                'mata_pelajaran' => $j->mataPelajaran?->nama,
                'kelas'       => $j->kelas?->nama,
                'kelas_id'    => $j->kelas_id,
                'jam_mulai'   => $j->jam_mulai,
                'jam_selesai' => $j->jam_selesai,
                'ruangan'     => $j->ruangan,
            ]);

        // ── Semua jadwal minggu ini ───────────────────────────────────────────
        $hariList = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
        $jadwalMinggu = JadwalPelajaran::with(['mataPelajaran', 'kelas'])
            ->where('guru_id', $user->id)
            ->whereIn('hari', $hariList)
            ->orderByRaw("FIELD(hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu')")
            ->orderBy('jam_mulai')
            ->get()
            ->groupBy('hari')
            ->map(fn($items) => $items->map(fn($j) => [
                'mata_pelajaran' => $j->mataPelajaran?->nama,
                'kelas'          => $j->kelas?->nama,
                'jam_mulai'      => $j->jam_mulai,
                'jam_selesai'    => $j->jam_selesai,
            ]));

            // Setelah baris $jadwalMinggu...

        // ── Total semua kelas yang diajar (semua hari) ────────────────────────
        $semuaKelasIds = JadwalPelajaran::where('guru_id', $user->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->pluck('kelas_id')
            ->unique()
            ->filter();

        $totalSiswaAjar = Siswa::whereIn('kelas_id', $semuaKelasIds)
            ->where('status', 'aktif')
            ->count();

        $totalKelasAjar = $semuaKelasIds->count();

        // ── Absensi kelas yang diajar hari ini ────────────────────────────────
        $kelasIds = $jadwalHariIni->pluck('kelas_id')->unique()->filter();
        $absensiKelas = [];

        foreach ($kelasIds as $kelasId) {
            $kelas       = Kelas::find($kelasId);
            $totalSiswa  = Siswa::where('kelas_id', $kelasId)->where('status','aktif')->count();
            $hadir       = AbsensiSiswa::where('kelas_id', $kelasId)->whereDate('tanggal', $today)->where('status','hadir')->count();
            $alfa        = AbsensiSiswa::where('kelas_id', $kelasId)->whereDate('tanggal', $today)->where('status','alfa')->count();
            $sakit       = AbsensiSiswa::where('kelas_id', $kelasId)->whereDate('tanggal', $today)->where('status','sakit')->count();
            $izin        = AbsensiSiswa::where('kelas_id', $kelasId)->whereDate('tanggal', $today)->where('status','izin')->count();

            // Daftar siswa alfa hari ini
            $siswaAlfa = AbsensiSiswa::with('siswa')
                ->where('kelas_id', $kelasId)
                ->whereDate('tanggal', $today)
                ->where('status', 'alfa')
                ->get()
                ->map(fn($a) => $a->siswa?->nama_lengkap)
                ->filter()
                ->values();

            $absensiKelas[] = [
                'kelas_id'    => $kelasId,
                'kelas'       => $kelas?->nama,
                'total_siswa' => $totalSiswa,
                'hadir'       => $hadir,
                'alfa'        => $alfa,
                'sakit'       => $sakit,
                'izin'        => $izin,
                'pct_hadir'   => $totalSiswa > 0 ? round(($hadir / $totalSiswa) * 100) : 0,
                'siswa_alfa'  => $siswaAlfa,
            ];
        }

        // ── Statistik absensi 5 hari terakhir ────────────────────────────────
        $absensi5Hari = [];
        for ($i = 4; $i >= 0; $i--) {
            $date = now()->subDays($i);
            if ($date->isWeekend()) continue;

            $totalHadir = 0;
            $totalSiswa = 0;

            foreach ($kelasIds as $kelasId) {
                $ts = Siswa::where('kelas_id', $kelasId)->where('status','aktif')->count();
                $h  = AbsensiSiswa::where('kelas_id', $kelasId)->whereDate('tanggal', $date)->where('status','hadir')->count();
                $totalSiswa += $ts;
                $totalHadir += $h;
            }

            $absensi5Hari[] = [
                'label' => $date->translatedFormat('D d/m'),
                'hadir' => $totalHadir,
                'tidak' => max(0, $totalSiswa - $totalHadir),
                'pct'   => $totalSiswa > 0 ? round(($totalHadir / $totalSiswa) * 100) : 0,
            ];
        }

        // ── Summary ───────────────────────────────────────────────────────────
        $totalKelas    = $jadwalHariIni->pluck('kelas_id')->unique()->count();
        $totalJadwal   = $jadwalHariIni->count();
        $totalHadir    = collect($absensiKelas)->sum('hadir');
        

        return Inertia::render('Guru/Dashboard', [
            'guru' => [
                'nama'    => $guru?->nama_lengkap ?? $user->name,
                'nip'     => $guru?->nip,
                'jabatan' => $guru?->jabatan,
            ],
            'jadwalHariIni' => $jadwalHariIni,
            'jadwalMinggu'  => $jadwalMinggu,
            'absensiKelas'  => $absensiKelas,
            'absensi5Hari'  => $absensi5Hari,
            'summary' => [
                'total_kelas'  => $totalKelasAjar,
                'total_jadwal' => $totalJadwal,
                'total_hadir'  => $totalHadir,
                'total_siswa'  => $totalSiswaAjar,
                'pct_hadir'    => $totalSiswaAjar > 0 ? round(($totalHadir / $totalSiswaAjar) * 100) : 0,
                'hari_ini'     => $hariIni,
            ],
            'tanggal' => $today->translatedFormat('l, d F Y'),
        ]);
    }
}
