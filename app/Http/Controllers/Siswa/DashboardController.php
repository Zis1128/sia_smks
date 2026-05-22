<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\IzinAbsensi;
use App\Models\JadwalPelajaran;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user       = auth()->user();
        $siswa      = $user->siswa;
        $tahunAktif = TahunAkademik::getAktif();
        $today      = now();
        $hariIni    = $today->locale('id')->dayName;
        $thisMonth  = $today->month;
        $thisYear   = $today->year;

        if (!$siswa) {
            return Inertia::render('Siswa/Dashboard', [
                'error' => 'Data siswa tidak ditemukan.',
            ]);
        }

        // ── Jadwal hari ini ───────────────────────────────────────────────────
        $jadwalHariIni = JadwalPelajaran::with(['mataPelajaran', 'guru'])
            ->where('kelas_id', $siswa->kelas_id)
            ->where('hari', $hariIni)
            ->orderBy('jam_mulai')
            ->get()
            ->map(fn($j) => [
                'mata_pelajaran' => $j->mataPelajaran?->nama,
                'guru'           => $j->guru?->nama_lengkap,
                'jam_mulai'      => $j->jam_mulai,
                'jam_selesai'    => $j->jam_selesai,
                'ruangan'        => $j->ruangan,
            ]);

        // ── Absensi hari ini ──────────────────────────────────────────────────
        $absensiHariIni = AbsensiSiswa::where('siswa_id', $siswa->id)
            ->whereDate('tanggal', $today)
            ->first();

        // ── Rekap absensi bulan ini ───────────────────────────────────────────
        $rekapBulan = AbsensiSiswa::where('siswa_id', $siswa->id)
            ->whereMonth('tanggal', $thisMonth)
            ->whereYear('tanggal', $thisYear)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        // ── Rekap absensi semester (tahun akademik aktif) ─────────────────────
        $rekapSemester = [
            'hadir' => AbsensiSiswa::where('siswa_id', $siswa->id)->where('status','hadir')->count(),
            'sakit' => AbsensiSiswa::where('siswa_id', $siswa->id)->where('status','sakit')->count(),
            'izin'  => AbsensiSiswa::where('siswa_id', $siswa->id)->where('status','izin')->count(),
            'alfa'  => AbsensiSiswa::where('siswa_id', $siswa->id)->where('status','alfa')->count(),
        ];
        $totalHariSekolah = array_sum($rekapSemester);
        $pctHadir = $totalHariSekolah > 0
            ? round(($rekapSemester['hadir'] / $totalHariSekolah) * 100) : 0;

        // ── Absensi 10 hari terakhir ──────────────────────────────────────────
        $absensi10Hari = [];
        for ($i = 9; $i >= 0; $i--) {
            $date    = now()->subDays($i);
            if ($date->isWeekend()) continue;
            $absensi = AbsensiSiswa::where('siswa_id', $siswa->id)
                ->whereDate('tanggal', $date)->first();
            $absensi10Hari[] = [
                'label'  => $date->translatedFormat('D d/m'),
                'status' => $absensi?->status ?? 'belum',
                'color'  => match($absensi?->status) {
                    'hadir' => '#22c55e', 'sakit' => '#f59e0b',
                    'izin'  => '#3b82f6', 'alfa'  => '#ef4444',
                    default => '#e5e7eb',
                },
            ];
        }

        // ── Tagihan aktif ─────────────────────────────────────────────────────
        $tagihanAktif = Tagihan::with('jenisPembayaran')
            ->where('siswa_id', $siswa->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->whereIn('status', ['belum_lunas', 'sebagian'])
            ->orderBy('jatuh_tempo')
            ->get()
            ->map(fn($t) => [
                'id'           => $t->id,
                'jenis'        => $t->jenisPembayaran?->nama,
                'nama_bulan'   => $t->nama_bulan,
                'sisa_format'  => $t->sisa_format,
                'status'       => $t->status,
                'jatuh_tempo'  => $t->jatuh_tempo?->translatedFormat('d M Y'),
                'is_overdue'   => $t->is_overdue,
            ]);

        // Summary tagihan
        $totalSisaTagihan = Tagihan::where('siswa_id', $siswa->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->sum(\Illuminate\Support\Facades\DB::raw('jumlah - jumlah_bayar - diskon'));
        $tagihanLunas = Tagihan::where('siswa_id', $siswa->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->where('status', 'lunas')->count();
        $tagihanTotal = Tagihan::where('siswa_id', $siswa->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->count();

        // ── Izin terakhir ─────────────────────────────────────────────────────
        $izinTerakhir = IzinAbsensi::where('siswa_id', $siswa->id)
            ->latest()->limit(3)->get()
            ->map(fn($i) => [
                'jenis'      => $i->jenis_izin,
                'tanggal'    => $i->tanggal_mulai,
                'status'     => $i->status,
                'keterangan' => $i->keterangan,
            ]);

        return Inertia::render('Siswa/Dashboard', [
            'siswa' => [
                'nama'    => $siswa->nama_lengkap,
                'nis'     => $siswa->nis,
                'kelas'   => $siswa->kelas?->nama,
                'jurusan' => $siswa->jurusan?->nama,
                'foto'    => $siswa->foto,
            ],
            'jadwalHariIni'   => $jadwalHariIni,
            'absensiHariIni'  => $absensiHariIni ? [
                'status'     => $absensiHariIni->status,
                'jam_masuk'  => $absensiHariIni->jam_masuk,
            ] : null,
            'rekapBulan'      => $rekapBulan,
            'rekapSemester'   => $rekapSemester,
            'pctHadir'        => $pctHadir,
            'absensi10Hari'   => $absensi10Hari,
            'tagihanAktif'    => $tagihanAktif,
            'tagihanSummary'  => [
                'sisa'        => (float) max(0, $totalSisaTagihan),
                'lunas'       => $tagihanLunas,
                'total'       => $tagihanTotal,
                'belum'       => $tagihanAktif->count(),
                'overdue'     => $tagihanAktif->where('is_overdue', true)->count(),
            ],
            'izinTerakhir'    => $izinTerakhir,
            'tahunAktif'      => $tahunAktif?->only(['id','tahun','semester']),
            'tanggal'         => $today->translatedFormat('l, d F Y'),
            'hariIni'         => $hariIni,
        ]);
    }
}
