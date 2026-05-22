<?php

namespace App\Http\Controllers\OrangTua;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\JadwalPelajaran;
use App\Models\OrangTua;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user       = auth()->user();
        $orangTua   = OrangTua::with('siswa.kelas.jurusan')->where('user_id', $user->id)->first();
        $tahunAktif = TahunAkademik::getAktif();
        $today      = now();
        $hariIni    = $today->locale('id')->dayName;
        $thisMonth  = $today->month;
        $thisYear   = $today->year;

        if (!$orangTua?->siswa) {
            return Inertia::render('OrangTua/Dashboard', [
                'error'  => 'Data anak tidak ditemukan.',
                'tanggal'=> $today->translatedFormat('l, d F Y'),
            ]);
        }

        $siswa = $orangTua->siswa;

        // ── Absensi hari ini ──────────────────────────────────────────────────
        $absensiHariIni = AbsensiSiswa::where('siswa_id', $siswa->id)
            ->whereDate('tanggal', $today)->first();

        // ── Rekap absensi bulan ini ───────────────────────────────────────────
        $rekapBulan = AbsensiSiswa::where('siswa_id', $siswa->id)
            ->whereMonth('tanggal', $thisMonth)->whereYear('tanggal', $thisYear)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')->pluck('total', 'status');

        // ── Rekap semester ────────────────────────────────────────────────────
        $rekapSemester = [
            'hadir' => AbsensiSiswa::where('siswa_id', $siswa->id)->where('status','hadir')->count(),
            'sakit' => AbsensiSiswa::where('siswa_id', $siswa->id)->where('status','sakit')->count(),
            'izin'  => AbsensiSiswa::where('siswa_id', $siswa->id)->where('status','izin')->count(),
            'alfa'  => AbsensiSiswa::where('siswa_id', $siswa->id)->where('status','alfa')->count(),
        ];
        $totalHari = array_sum($rekapSemester);
        $pctHadir  = $totalHari > 0 ? round(($rekapSemester['hadir'] / $totalHari) * 100) : 0;

        // ── Absensi 7 hari terakhir ───────────────────────────────────────────
        $absensi7Hari = [];
        for ($i = 6; $i >= 0; $i--) {
            $date    = now()->subDays($i);
            if ($date->isWeekend()) continue;
            $absensi = AbsensiSiswa::where('siswa_id', $siswa->id)->whereDate('tanggal', $date)->first();
            $absensi7Hari[] = [
                'label'  => $date->translatedFormat('D d/m'),
                'status' => $absensi?->status ?? 'belum',
                'color'  => match($absensi?->status) {
                    'hadir' => '#22c55e','sakit' => '#f59e0b',
                    'izin'  => '#3b82f6','alfa'  => '#ef4444',
                    default => '#e5e7eb',
                },
            ];
        }

        // ── Jadwal hari ini ───────────────────────────────────────────────────
        $jadwalHariIni = JadwalPelajaran::with(['mataPelajaran','guru'])
            ->where('kelas_id', $siswa->kelas_id)
            ->where('hari', $hariIni)
            ->orderBy('jam_mulai')
            ->get()
            ->map(fn($j) => [
                'mata_pelajaran' => $j->mataPelajaran?->nama,
                'guru'           => $j->guru?->nama_lengkap,
                'jam_mulai'      => $j->jam_mulai,
                'jam_selesai'    => $j->jam_selesai,
            ]);

        // ── Tagihan aktif ─────────────────────────────────────────────────────
        $tagihanAktif = Tagihan::with('jenisPembayaran')
            ->where('siswa_id', $siswa->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->whereIn('status', ['belum_lunas','sebagian'])
            ->orderBy('jatuh_tempo')
            ->get()
            ->map(fn($t) => [
                'id'          => $t->id,
                'jenis'       => $t->jenisPembayaran?->nama,
                'nama_bulan'  => $t->nama_bulan,
                'sisa'        => (float) $t->sisa,
                'sisa_format' => $t->sisa_format,
                'status'      => $t->status,
                'jatuh_tempo' => $t->jatuh_tempo?->translatedFormat('d M Y'),
                'is_overdue'  => $t->is_overdue,
            ]);

        $totalSisa    = $tagihanAktif->sum('sisa');
        $tagihanLunas = Tagihan::where('siswa_id', $siswa->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->where('status','lunas')->count();
        $tagihanTotal = Tagihan::where('siswa_id', $siswa->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->count();

        return Inertia::render('OrangTua/Dashboard', [
            'orangTua' => [
                'nama'     => $orangTua->nama ?? $user->name,
                'hubungan' => $orangTua->hubungan ?? 'Orang Tua',
            ],
            'siswa' => [
                'nama'    => $siswa->nama_lengkap,
                'nis'     => $siswa->nis,
                'kelas'   => $siswa->kelas?->nama,
                'jurusan' => $siswa->kelas?->jurusan?->nama,
            ],
            'absensiHariIni'  => $absensiHariIni ? [
                'status'    => $absensiHariIni->status,
                'jam_masuk' => $absensiHariIni->jam_masuk,
            ] : null,
            'rekapBulan'     => $rekapBulan,
            'rekapSemester'  => $rekapSemester,
            'pctHadir'       => $pctHadir,
            'absensi7Hari'   => $absensi7Hari,
            'jadwalHariIni'  => $jadwalHariIni,
            'tagihanAktif'   => $tagihanAktif,
            'tagihanSummary' => [
                'total_sisa' => $totalSisa,
                'lunas'      => $tagihanLunas,
                'total'      => $tagihanTotal,
                'belum'      => $tagihanAktif->count(),
                'overdue'    => $tagihanAktif->where('is_overdue', true)->count(),
            ],
            'tahunAktif'  => $tahunAktif?->only(['id','tahun','semester']),
            'tanggal'     => $today->translatedFormat('l, d F Y'),
            'hariIni'     => $hariIni,
            'bulanIni'    => $today->translatedFormat('F Y'),
        ]);
    }
}
