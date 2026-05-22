<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\Pembayaran;
use App\Models\ReminderLog;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $today      = now();
        $thisMonth  = $today->month;
        $thisYear   = $today->year;

        // ── Summary Cards ─────────────────────────────────────────────────────
        $pemasukanHariIni  = Pembayaran::where('status','verified')
            ->whereDate('tanggal_bayar', $today)->sum('jumlah');
        $transaksiHariIni  = Pembayaran::where('status','verified')
            ->whereDate('tanggal_bayar', $today)->count();
        $pemasukanBulanIni = Pembayaran::where('status','verified')
            ->whereMonth('tanggal_bayar', $thisMonth)
            ->whereYear('tanggal_bayar', $thisYear)->sum('jumlah');
        $pendingVerif      = Pembayaran::where('status','pending')
            ->where('metode','transfer')->count();
        $tagihanBelumLunas = Tagihan::when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->whereIn('status',['belum_lunas','sebagian'])->count();
        $totalTagihan      = Tagihan::when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->sum('jumlah');
        $totalTerbayar     = Tagihan::when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->sum('jumlah_bayar');
        $pctTerkumpul      = $totalTagihan > 0 ? round(($totalTerbayar / $totalTagihan) * 100) : 0;

        // ── Pemasukan per hari 14 hari terakhir ───────────────────────────────
        $pemasukan14Hari = [];
        for ($i = 13; $i >= 0; $i--) {
            $date = now()->subDays($i);
            if ($date->isWeekend()) continue;
            $total = Pembayaran::where('status','verified')
                ->whereDate('tanggal_bayar', $date)->sum('jumlah');
            $pemasukan14Hari[] = [
                'label' => $date->translatedFormat('D d/m'),
                'total' => (float) $total,
            ];
        }

        // ── Pemasukan per metode bulan ini ────────────────────────────────────
        $perMetode = Pembayaran::selectRaw('metode, SUM(jumlah) as total, COUNT(*) as count')
            ->where('status','verified')
            ->whereMonth('tanggal_bayar', $thisMonth)
            ->whereYear('tanggal_bayar', $thisYear)
            ->groupBy('metode')
            ->get()
            ->map(fn($r) => [
                'metode' => $r->metode,
                'label'  => match($r->metode) { 'cash' => 'Tunai', 'transfer' => 'Transfer', 'midtrans' => 'Online', default => $r->metode },
                'total'  => (float) $r->total,
                'count'  => (int) $r->count,
                'color'  => match($r->metode) { 'cash' => '#22c55e', 'transfer' => '#3b82f6', 'midtrans' => '#8b5cf6', default => '#9ca3af' },
            ]);

        // ── Progress tagihan per kategori ─────────────────────────────────────
        $progressKategori = Tagihan::join('jenis_pembayaran','tagihan.jenis_pembayaran_id','=','jenis_pembayaran.id')
            ->selectRaw('jenis_pembayaran.kategori, SUM(tagihan.jumlah) as total, SUM(tagihan.jumlah_bayar) as terbayar, COUNT(*) as count')
            ->when($tahunAktif, fn($q) => $q->where('tagihan.tahun_akademik_id', $tahunAktif->id))
            ->groupBy('jenis_pembayaran.kategori')
            ->get()
            ->map(fn($r) => [
                'kategori' => $r->kategori,
                'label'    => match($r->kategori) { 'spp' => 'SPP', 'du' => 'Dana Ujian', 'seragam' => 'Seragam', 'kegiatan' => 'Kegiatan', default => 'Lainnya' },
                'total'    => (float) $r->total,
                'terbayar' => (float) $r->terbayar,
                'sisa'     => max(0, (float)$r->total - (float)$r->terbayar),
                'pct'      => $r->total > 0 ? round(($r->terbayar / $r->total) * 100) : 0,
                'count'    => (int) $r->count,
            ]);

        // ── Transaksi terbaru ─────────────────────────────────────────────────
        $transaksiTerbaru = Pembayaran::with(['siswa','tagihan.jenisPembayaran'])
            ->where('status','verified')
            ->latest('tanggal_bayar')
            ->limit(8)
            ->get()
            ->map(fn($p) => [
                'kode'    => $p->kode_pembayaran,
                'nama'    => $p->siswa?->nama_lengkap,
                'jenis'   => $p->tagihan?->jenisPembayaran?->nama,
                'jumlah'  => $p->jumlah_format,
                'metode'  => $p->metode_label,
                'metode_raw' => $p->metode,
                'tanggal' => $p->tanggal_bayar->translatedFormat('d M, H:i'),
            ]);

        // ── Pending transfer detail ───────────────────────────────────────────
        $pendingDetail = Pembayaran::with(['siswa','tagihan.jenisPembayaran'])
            ->where('status','pending')
            ->where('metode','transfer')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn($p) => [
                'id'      => $p->id,
                'kode'    => $p->kode_pembayaran,
                'nama'    => $p->siswa?->nama_lengkap,
                'jumlah'  => $p->jumlah_format,
                'tanggal' => $p->tanggal_bayar->translatedFormat('d M Y'),
            ]);

        // ── Target pemasukan (perbandingan bulan lalu) ────────────────────────
        $bulanLalu = now()->subMonth();
        $pemasukanBulanLalu = Pembayaran::where('status','verified')
            ->whereMonth('tanggal_bayar', $bulanLalu->month)
            ->whereYear('tanggal_bayar', $bulanLalu->year)
            ->sum('jumlah');

        $pctVsBulanLalu = $pemasukanBulanLalu > 0
            ? round((($pemasukanBulanIni - $pemasukanBulanLalu) / $pemasukanBulanLalu) * 100)
            : 0;

        // ── Reminder terkirim hari ini ────────────────────────────────────────
        $reminderHariIni = ReminderLog::whereDate('created_at', $today)->count();

        return Inertia::render('Bendahara/Dashboard', [
            'summary' => [
                'pemasukan_hari'    => (float) $pemasukanHariIni,
                'transaksi_hari'    => $transaksiHariIni,
                'pemasukan_bulan'   => (float) $pemasukanBulanIni,
                'pemasukan_bulan_lalu' => (float) $pemasukanBulanLalu,
                'pct_vs_bulan_lalu' => $pctVsBulanLalu,
                'pending_verif'     => $pendingVerif,
                'tagihan_belum'     => $tagihanBelumLunas,
                'total_tagihan'     => (float) $totalTagihan,
                'total_terbayar'    => (float) $totalTerbayar,
                'pct_terkumpul'     => $pctTerkumpul,
                'reminder_hari'     => $reminderHariIni,
            ],
            'pemasukan14Hari'  => $pemasukan14Hari,
            'perMetode'        => $perMetode,
            'progressKategori' => $progressKategori,
            'transaksiTerbaru' => $transaksiTerbaru,
            'pendingDetail'    => $pendingDetail,
            'tahunAktif'       => $tahunAktif?->only(['id','tahun','semester']),
            'tanggal'          => $today->translatedFormat('l, d F Y'),
            'bulanIni'         => $today->translatedFormat('F Y'),
        ]);
    }
}
