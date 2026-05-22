<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\JenisPembayaran;
use App\Models\Kelas;
use App\Models\Pembayaran;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\LaporanKeuanganExport;

class LaporanKeuanganController extends Controller
{
    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $tahunId    = $request->tahun_akademik_id ?? $tahunAktif?->id;
        $tahun      = $request->tahun ?? now()->year;
        $bulan      = $request->bulan ?? null;
        $kelasId    = $request->kelas_id ?? null;

        // ── Pemasukan per bulan (12 bulan) ───────────────────────────────────
        $pemasukanPerBulan = Pembayaran::selectRaw('MONTH(tanggal_bayar) as bulan, SUM(jumlah) as total, COUNT(*) as count')
            ->where('status', 'verified')
            ->whereYear('tanggal_bayar', $tahun)
            ->when($kelasId, fn($q) => $q->whereHas('tagihan', fn($t) => $t->where('kelas_id', $kelasId)))
            ->groupBy(DB::raw('MONTH(tanggal_bayar)'))
            ->orderBy('bulan')
            ->get()
            ->keyBy('bulan');

        $chartBulan = [];
        $namaBulan  = ['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
        for ($i = 1; $i <= 12; $i++) {
            $chartBulan[] = [
                'bulan'  => $namaBulan[$i],
                'total'  => (float) ($pemasukanPerBulan[$i]->total ?? 0),
                'count'  => (int)   ($pemasukanPerBulan[$i]->count ?? 0),
            ];
        }

        // ── Pemasukan per kategori ────────────────────────────────────────────
        $perKategori = Pembayaran::join('tagihan', 'pembayaran.tagihan_id', '=', 'tagihan.id')
            ->join('jenis_pembayaran', 'tagihan.jenis_pembayaran_id', '=', 'jenis_pembayaran.id')
            ->selectRaw('jenis_pembayaran.kategori, SUM(pembayaran.jumlah) as total, COUNT(*) as count')
            ->where('pembayaran.status', 'verified')
            ->whereYear('pembayaran.tanggal_bayar', $tahun)
            ->when($tahunId, fn($q) => $q->where('tagihan.tahun_akademik_id', $tahunId))
            ->groupBy('jenis_pembayaran.kategori')
            ->get()
            ->map(fn($r) => [
                'kategori' => $r->kategori,
                'label'    => match($r->kategori) {
                    'spp'      => 'SPP',
                    'du'       => 'Dana Ujian',
                    'seragam'  => 'Seragam',
                    'kegiatan' => 'Kegiatan',
                    default    => 'Lainnya',
                },
                'total'    => (float) $r->total,
                'count'    => (int) $r->count,
            ]);

        // ── Pemasukan per kelas ───────────────────────────────────────────────
        $perKelas = Pembayaran::join('tagihan', 'pembayaran.tagihan_id', '=', 'tagihan.id')
            ->join('kelas', 'tagihan.kelas_id', '=', 'kelas.id')
            ->selectRaw('kelas.id, kelas.nama, SUM(pembayaran.jumlah) as total_bayar')
            ->where('pembayaran.status', 'verified')
            ->whereYear('pembayaran.tanggal_bayar', $tahun)
            ->when($tahunId, fn($q) => $q->where('tagihan.tahun_akademik_id', $tahunId))
            ->groupBy('kelas.id', 'kelas.nama')
            ->orderBy('kelas.nama')
            ->get();

        // Tambahkan info tagihan & sisa per kelas
        $perKelasData = $perKelas->map(function($k) use ($tahunId) {
            $totalTagihan = Tagihan::where('kelas_id', $k->id)
                ->when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))
                ->sum('jumlah');
            $totalBayar = (float) $k->total_bayar;
            return [
                'id'            => $k->id,
                'nama'          => $k->nama,
                'total_tagihan' => $totalTagihan,
                'total_bayar'   => $totalBayar,
                'sisa'          => max(0, $totalTagihan - $totalBayar),
                'pct'           => $totalTagihan > 0 ? round(($totalBayar / $totalTagihan) * 100) : 0,
            ];
        })->sortByDesc('pct')->values();

        // ── Summary bulan ini / tahun ini ─────────────────────────────────────
        $summary = [
            'total_tahun'    => Pembayaran::where('status','verified')->whereYear('tanggal_bayar', $tahun)->sum('jumlah'),
            'total_bulan_ini'=> Pembayaran::where('status','verified')->whereYear('tanggal_bayar', now()->year)->whereMonth('tanggal_bayar', now()->month)->sum('jumlah'),
            'total_tagihan'  => Tagihan::when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))->sum('jumlah'),
            'total_lunas'    => Tagihan::when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))->where('status','lunas')->count(),
            'total_belum'    => Tagihan::when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))->where('status','!=','lunas')->count(),
            'total_siswa'    => Tagihan::when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))->distinct('siswa_id')->count('siswa_id'),
        ];

        // ── Transaksi terbaru ─────────────────────────────────────────────────
        $transaksiTerbaru = Pembayaran::with(['siswa', 'tagihan.jenisPembayaran'])
            ->where('status', 'verified')
            ->when($bulan, fn($q) => $q->whereMonth('tanggal_bayar', $bulan))
            ->whereYear('tanggal_bayar', $tahun)
            ->latest('tanggal_bayar')
            ->limit(10)
            ->get()
            ->map(fn($p) => [
                'kode'         => $p->kode_pembayaran,
                'nama_siswa'   => $p->siswa?->nama_lengkap,
                'jenis'        => $p->tagihan?->jenisPembayaran?->nama,
                'jumlah_format'=> $p->jumlah_format,
                'metode_label' => $p->metode_label,
                'tanggal'      => $p->tanggal_bayar->translatedFormat('d M Y'),
            ]);

        return Inertia::render('Bendahara/LaporanKeuangan/Index', [
            'chartBulan'      => $chartBulan,
            'perKategori'     => $perKategori,
            'perKelas'        => $perKelasData,
            'transaksiTerbaru'=> $transaksiTerbaru,
            'summary'         => $summary,
            'kelas'           => Kelas::where('tahun_akademik_id', $tahunId ?? 0)
                ->orderBy('nama')->get(['id','nama'])
                ->map(fn($k) => ['id' => $k->id, 'nama' => $k->nama]),
            'tahunAkademik'   => TahunAkademik::orderByDesc('tahun')->get(['id','tahun','semester']),
            'tahunAktif'      => $tahunAktif?->only(['id','tahun','semester']),
            'filters'         => [
                'tahun'             => $tahun,
                'bulan'             => $bulan,
                'kelas_id'          => $kelasId,
                'tahun_akademik_id' => $tahunId,
            ],
        ]);
    }

    public function exportExcel(Request $request)
    {
        $tahun = $request->tahun ?? now()->year;
        $filename = "laporan-keuangan-{$tahun}.xlsx";
        return Excel::download(new LaporanKeuanganExport($request->all()), $filename);
    }

    public function exportPdf(Request $request)
    {
        $tahunAktif = TahunAkademik::getAktif();
        $tahunId    = $request->tahun_akademik_id ?? $tahunAktif?->id;
        $tahun      = $request->tahun ?? now()->year;

        $namaBulan = ['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

        $pemasukanPerBulan = Pembayaran::selectRaw('MONTH(tanggal_bayar) as bulan, SUM(jumlah) as total, COUNT(*) as count')
            ->where('status', 'verified')
            ->whereYear('tanggal_bayar', $tahun)
            ->groupBy(DB::raw('MONTH(tanggal_bayar)'))
            ->orderBy('bulan')
            ->get()
            ->keyBy('bulan');

        $bulanData = [];
        for ($i = 1; $i <= 12; $i++) {
            $bulanData[] = [
                'nama'  => $namaBulan[$i],
                'total' => (float) ($pemasukanPerBulan[$i]->total ?? 0),
                'count' => (int)   ($pemasukanPerBulan[$i]->count ?? 0),
            ];
        }

        $perKelas = Pembayaran::join('tagihan', 'pembayaran.tagihan_id', '=', 'tagihan.id')
            ->join('kelas', 'tagihan.kelas_id', '=', 'kelas.id')
            ->selectRaw('kelas.nama, SUM(pembayaran.jumlah) as total_bayar')
            ->where('pembayaran.status', 'verified')
            ->whereYear('pembayaran.tanggal_bayar', $tahun)
            ->when($tahunId, fn($q) => $q->where('tagihan.tahun_akademik_id', $tahunId))
            ->groupBy('kelas.nama')
            ->orderBy('kelas.nama')
            ->get();

        $pdf = Pdf::loadView('pdf.laporan-keuangan', [
            'tahun'      => $tahun,
            'bulanData'  => $bulanData,
            'perKelas'   => $perKelas,
            'totalTahun' => array_sum(array_column($bulanData, 'total')),
            'sekolah'    => config('school.name', 'SMKS Islam YPI 2 Way Jepara'),
            'tanggalCetak' => now()->translatedFormat('d F Y'),
        ])->setPaper('a4', 'portrait');

        return $pdf->download("laporan-keuangan-{$tahun}.pdf");
    }
}
