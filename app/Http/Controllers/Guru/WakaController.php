<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AbsensiGuru;
use App\Models\AbsensiSiswa;
use App\Models\Guru;
use App\Models\JadwalPelajaran;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use App\Models\User;
use Carbon\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class WakaController extends Controller
{
    public function index(): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $today      = now();
        $hariIni    = $today->locale('id')->dayName;
        $thisMonth  = $today->month;
        $thisYear   = $today->year;

        // ── Summary ───────────────────────────────────────────────────────────
        $totalSiswa   = Siswa::where('status', 'aktif')->count();
        $totalGuru    = Guru::where('status', 'aktif')->count();
        $totalKelas   = Kelas::where('is_active', true)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->count();
        $totalMapel   = MataPelajaran::where('is_active', true)->count();

        // Kehadiran siswa hari ini
        $hadirSiswa   = AbsensiSiswa::whereDate('tanggal', $today)->where('status', 'hadir')->count();
        $alfaSiswa    = AbsensiSiswa::whereDate('tanggal', $today)->where('status', 'alfa')->count();
        $pctSiswa     = $totalSiswa > 0 ? round(($hadirSiswa / $totalSiswa) * 100) : 0;

        // Kehadiran guru hari ini
        $hadirGuru    = AbsensiGuru::whereDate('tanggal', $today)->where('status', 'hadir')->count();
        $pctGuru      = $totalGuru > 0 ? round(($hadirGuru / $totalGuru) * 100) : 0;

        // ── Jadwal mengajar hari ini ──────────────────────────────────────────
        $jadwalHariIni = JadwalPelajaran::with(['guru', 'mataPelajaran', 'kelas'])
            ->where('hari', $hariIni)
            ->when($tahunAktif, fn($q) =>
                $q->whereHas('kelas', fn($k) => $k->where('tahun_akademik_id', $tahunAktif->id))
            )
            ->orderBy('jam_mulai')
            ->get()
            ->map(fn($j) => [
                'id'             => $j->id,
                'guru'           => $j->guru?->nama_lengkap,
                'mata_pelajaran' => $j->mataPelajaran?->nama,
                'kelas'          => $j->kelas?->nama,
                'jam_mulai'      => $j->jam_mulai,
                'jam_selesai'    => $j->jam_selesai,
                'ruangan'        => $j->ruangan,
            ]);

        // ── Absensi guru per hari 7 hari terakhir ────────────────────────────
        $absensiGuru7Hari = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            if ($date->isWeekend()) continue;
            $absensiGuru7Hari[] = [
                'label'  => $date->translatedFormat('D d/m'),
                'hadir'  => AbsensiGuru::whereDate('tanggal', $date)->where('status', 'hadir')->count(),
                'tidak'  => AbsensiGuru::whereDate('tanggal', $date)->whereIn('status', ['alfa','izin','sakit'])->count(),
            ];
        }

        // ── Kehadiran siswa per kelas hari ini ────────────────────────────────
        $kehadiranPerKelas = Kelas::with('jurusan')
            ->where('is_active', true)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->orderBy('tingkat')->orderBy('nama')
            ->get()
            ->map(function ($kelas) use ($today) {
                $total = Siswa::where('kelas_id', $kelas->id)->where('status', 'aktif')->count();
                $hadir = AbsensiSiswa::where('kelas_id', $kelas->id)->whereDate('tanggal', $today)->where('status', 'hadir')->count();
                return [
                    'nama'  => $kelas->nama,
                    'total' => $total,
                    'hadir' => $hadir,
                    'alfa'  => AbsensiSiswa::where('kelas_id', $kelas->id)->whereDate('tanggal', $today)->where('status', 'alfa')->count(),
                    'pct'   => $total > 0 ? round(($hadir / $total) * 100) : 0,
                ];
            })
            ->filter(fn($k) => $k['total'] > 0)
            ->values();

        // ── Guru yang belum hadir hari ini ────────────────────────────────────
        $guruBelumHadir = Guru::whereDoesntHave('absensi', fn($q) =>
                $q->whereDate('tanggal', $today)
            )
            ->where('status', 'aktif')
            ->orderBy('nama_lengkap')
            ->limit(10)
            ->get(['id', 'nama_lengkap', 'jabatan']);

        // ── Distribusi jadwal per mapel ───────────────────────────────────────
        $distribusiMapel = JadwalPelajaran::join('mata_pelajaran', 'jadwal_pelajaran.mata_pelajaran_id', '=', 'mata_pelajaran.id')
            ->selectRaw('mata_pelajaran.nama, COUNT(*) as jumlah_sesi')
            ->when($tahunAktif, fn($q) =>
                $q->whereHas('kelas', fn($k) => $k->where('tahun_akademik_id', $tahunAktif->id))
            )
            ->groupBy('mata_pelajaran.nama')
            ->orderByDesc('jumlah_sesi')
            ->limit(8)
            ->get()
            ->map(fn($r) => ['nama' => $r->nama, 'jumlah' => (int) $r->jumlah_sesi]);

        // ── Rekap absensi siswa bulan ini ─────────────────────────────────────
        $rekapBulan = [
            'hadir' => AbsensiSiswa::whereMonth('tanggal', $thisMonth)->whereYear('tanggal', $thisYear)->where('status', 'hadir')->count(),
            'sakit' => AbsensiSiswa::whereMonth('tanggal', $thisMonth)->whereYear('tanggal', $thisYear)->where('status', 'sakit')->count(),
            'izin'  => AbsensiSiswa::whereMonth('tanggal', $thisMonth)->whereYear('tanggal', $thisYear)->where('status', 'izin')->count(),
            'alfa'  => AbsensiSiswa::whereMonth('tanggal', $thisMonth)->whereYear('tanggal', $thisYear)->where('status', 'alfa')->count(),
        ];

        return Inertia::render('Guru/WakaDashboard', [
            'summary' => [
                'total_siswa'  => $totalSiswa,
                'total_guru'   => $totalGuru,
                'total_kelas'  => $totalKelas,
                'total_mapel'  => $totalMapel,
                'hadir_siswa'  => $hadirSiswa,
                'alfa_siswa'   => $alfaSiswa,
                'pct_siswa'    => $pctSiswa,
                'hadir_guru'   => $hadirGuru,
                'pct_guru'     => $pctGuru,
                'jadwal_hari'  => $jadwalHariIni->count(),
            ],
            'jadwalHariIni'    => $jadwalHariIni->take(8),
            'absensiGuru7Hari' => $absensiGuru7Hari,
            'kehadiranPerKelas'=> $kehadiranPerKelas,
            'guruBelumHadir'   => $guruBelumHadir,
            'distribusiMapel'  => $distribusiMapel,
            'rekapBulan'       => $rekapBulan,
            'tahunAktif'       => $tahunAktif?->only(['id','tahun','semester']),
            'tanggal'          => $today->translatedFormat('l, d F Y'),
            'hariIni'          => $hariIni,

            'links' => [
            'absensi_siswa' => '/waka/absensi/siswa',
            'absensi_guru'  => '/waka/absensi/guru',
            'jadwal'        => '/waka/jadwal',
            'kelas'         => '/waka/kelas',
            'mapel'         => '/waka/mapel',
            'laporan'       => '/waka/absensi/laporan',
            ],
        ]);
    }
}
