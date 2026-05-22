<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\Kelas;
use App\Models\Pembayaran;
use App\Models\Siswa;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $today      = now()->toDateString();
        $thisMonth  = now()->month;
        $thisYear   = now()->year;

        // ── Summary Cards ─────────────────────────────────────────────────────
        $summary = [
            'total_siswa'      => Siswa::where('status', 'aktif')->count(),
            'total_guru'       => User::role('guru')->count(),
            'hadir_hari_ini'   => AbsensiSiswa::whereDate('tanggal', $today)->where('status', 'hadir')->count(),
            'alfa_hari_ini'    => AbsensiSiswa::whereDate('tanggal', $today)->where('status', 'alfa')->count(),
            'pemasukan_bulan'  => Pembayaran::where('status', 'verified')->whereMonth('tanggal_bayar', $thisMonth)->whereYear('tanggal_bayar', $thisYear)->sum('jumlah'),
            'tagihan_belum'    => Tagihan::when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))->where('status', '!=', 'lunas')->count(),
            'pending_verif'    => Pembayaran::where('status', 'pending')->where('metode', 'transfer')->count(),
            'total_kelas'      => Kelas::where('is_active', true)->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))->count(),
        ];

        // ── Absensi 7 hari terakhir ───────────────────────────────────────────
        $absensi7Hari = [];
        for ($i = 6; $i >= 0; $i--) {
            $date  = now()->subDays($i);
            $label = $date->translatedFormat('D d/m');
            $absensi7Hari[] = [
                'label'   => $label,
                'hadir'   => AbsensiSiswa::whereDate('tanggal', $date)->where('status', 'hadir')->count(),
                'sakit'   => AbsensiSiswa::whereDate('tanggal', $date)->where('status', 'sakit')->count(),
                'izin'    => AbsensiSiswa::whereDate('tanggal', $date)->where('status', 'izin')->count(),
                'alfa'    => AbsensiSiswa::whereDate('tanggal', $date)->where('status', 'alfa')->count(),
            ];
        }

        // ── Pemasukan 6 bulan terakhir ────────────────────────────────────────
        $pemasukan6Bulan = [];
        for ($i = 5; $i >= 0; $i--) {
            $date  = now()->subMonths($i);
            $total = Pembayaran::where('status', 'verified')
                ->whereMonth('tanggal_bayar', $date->month)
                ->whereYear('tanggal_bayar', $date->year)
                ->sum('jumlah');
            $pemasukan6Bulan[] = [
                'label' => $date->translatedFormat('M Y'),
                'total' => (float) $total,
            ];
        }

        // ── Progress tagihan per kategori ─────────────────────────────────────
        $progressTagihan = Tagihan::join('jenis_pembayaran', 'tagihan.jenis_pembayaran_id', '=', 'jenis_pembayaran.id')
            ->selectRaw('jenis_pembayaran.kategori, SUM(tagihan.jumlah) as total, SUM(tagihan.jumlah_bayar) as terbayar, COUNT(*) as count')
            ->when($tahunAktif, fn($q) => $q->where('tagihan.tahun_akademik_id', $tahunAktif->id))
            ->groupBy('jenis_pembayaran.kategori')
            ->get()
            ->map(fn($r) => [
                'kategori' => $r->kategori,
                'label'    => match($r->kategori) { 'spp' => 'SPP', 'du' => 'Dana Ujian', 'seragam' => 'Seragam', 'kegiatan' => 'Kegiatan', default => 'Lainnya' },
                'total'    => (float) $r->total,
                'terbayar' => (float) $r->terbayar,
                'pct'      => $r->total > 0 ? round(($r->terbayar / $r->total) * 100) : 0,
                'count'    => (int) $r->count,
            ]);

        // ── Kehadiran per kelas hari ini ──────────────────────────────────────
        $kehadiranKelas = Kelas::with('jurusan')
            ->where('is_active', true)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->orderBy('tingkat')->orderBy('nama')
            ->get()
            ->map(function($kelas) use ($today) {
                $totalSiswa = Siswa::where('kelas_id', $kelas->id)->where('status', 'aktif')->count();
                $hadir      = AbsensiSiswa::where('kelas_id', $kelas->id)->whereDate('tanggal', $today)->where('status', 'hadir')->count();
                return [
                    'nama'        => $kelas->nama,
                    'total_siswa' => $totalSiswa,
                    'hadir'       => $hadir,
                    'tidak_hadir' => $totalSiswa - $hadir,
                    'pct'         => $totalSiswa > 0 ? round(($hadir / $totalSiswa) * 100) : 0,
                ];
            })
            ->filter(fn($k) => $k['total_siswa'] > 0)
            ->values();

        // ── Transaksi pembayaran terbaru ──────────────────────────────────────
        $transaksiTerbaru = Pembayaran::with(['siswa', 'tagihan.jenisPembayaran'])
            ->where('status', 'verified')
            ->latest('tanggal_bayar')
            ->limit(6)
            ->get()
            ->map(fn($p) => [
                'nama'    => $p->siswa?->nama_lengkap,
                'jenis'   => $p->tagihan?->jenisPembayaran?->nama,
                'jumlah'  => $p->jumlah_format,
                'metode'  => $p->metode_label,
                'tanggal' => $p->tanggal_bayar->translatedFormat('d M'),
                'color'   => match($p->metode) { 'cash' => 'green', 'transfer' => 'blue', default => 'violet' },
            ]);

        // ── Siswa terbaru bergabung ───────────────────────────────────────────
        $siswaTerbaru = Siswa::with('kelas')
            ->where('status', 'aktif')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn($s) => [
                'nama'  => $s->nama_lengkap,
                'nis'   => $s->nis,
                'kelas' => $s->kelas?->nama,
            ]);

        return Inertia::render('Superadmin/Dashboard', [
            'summary'          => $summary,
            'absensi7Hari'     => $absensi7Hari,
            'pemasukan6Bulan'  => $pemasukan6Bulan,
            'progressTagihan'  => $progressTagihan,
            'kehadiranKelas'   => $kehadiranKelas,
            'transaksiTerbaru' => $transaksiTerbaru,
            'siswaTerbaru'     => $siswaTerbaru,
            'tahunAktif'       => $tahunAktif?->only(['id','tahun','semester']),
            'tanggal'          => now()->translatedFormat('l, d F Y'),
        ]);
    }
}
