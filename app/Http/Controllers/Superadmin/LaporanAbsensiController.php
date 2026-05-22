<?php

namespace App\Http\Controllers\Superadmin;

use App\Exports\AbsensiSiswaExport;
use App\Exports\RekapAbsensiExport;
use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LaporanAbsensiController extends Controller
{
    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();

        return Inertia::render('Superadmin/LaporanAbsensi/Index', [
            'kelas'      => Kelas::with('jurusan')
                ->where('tahun_akademik_id', $tahunAktif?->id)
                ->where('is_active', true)
                ->orderBy('tingkat')->orderBy('nama')
                ->get()->map(fn($k) => [
                    'id'      => $k->id,
                    'nama'    => $k->nama,
                    'jurusan' => $k->jurusan?->nama,
                ]),
            'tahunAkademik' => TahunAkademik::orderByDesc('tahun')->get(['id','tahun','semester']),
            'tahunAktif'    => $tahunAktif?->only(['id','tahun','semester']),
        ]);
    }

    // ─── Export Excel harian ─────────────────────────────────────────────────
    public function exportExcel(Request $request): BinaryFileResponse
    {
        $request->validate([
            'kelas_id' => ['required', 'exists:kelas,id'],
            'bulan'    => ['required', 'integer', 'min:1', 'max:12'],
            'tahun'    => ['required', 'integer'],
            'tipe'     => ['required', 'in:harian,rekap'],
        ]);

        $kelas  = Kelas::with('jurusan')->findOrFail($request->kelas_id);
        $bulan  = (int) $request->bulan;
        $tahun  = (int) $request->tahun;
        $tahunAktif = TahunAkademik::getAktif();

        $bulanNames = ['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
        $namaBulan  = $bulanNames[$bulan];
        $namaFile   = "absensi_{$kelas->nama}_{$namaBulan}_{$tahun}";
        $namaFile   = strtolower(preg_replace('/\s+/', '_', $namaFile));

        $export = $request->tipe === 'rekap'
            ? new RekapAbsensiExport($kelas->id, $bulan, $tahun, $tahunAktif?->id)
            : new AbsensiSiswaExport($kelas->id, $bulan, $tahun, $tahunAktif?->id);

        return Excel::download($export, "{$namaFile}.xlsx");
    }

    // ─── Export PDF ──────────────────────────────────────────────────────────
    public function exportPdf(Request $request): mixed
    {
        $request->validate([
            'kelas_id' => ['required', 'exists:kelas,id'],
            'bulan'    => ['required', 'integer', 'min:1', 'max:12'],
            'tahun'    => ['required', 'integer'],
            'tipe'     => ['required', 'in:harian,rekap'],
        ]);

        $kelas       = Kelas::with('jurusan')->findOrFail($request->kelas_id);
        $bulan       = (int) $request->bulan;
        $tahun       = (int) $request->tahun;
        $tahunAktif  = TahunAkademik::getAktif();
        $tipe        = $request->tipe;

        $bulanNames  = ['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
        $namaBulan   = $bulanNames[$bulan];

        if ($tipe === 'harian') {
            $records = AbsensiSiswa::with(['siswa', 'kelas'])
                ->where('kelas_id', $kelas->id)
                ->whereMonth('tanggal', $bulan)
                ->whereYear('tanggal', $tahun)
                ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
                ->orderBy('tanggal')->orderBy('siswa_id')
                ->get();
            $data = ['records' => $records];

        } else {
            // Rekap per siswa
            $siswaDiKelas = Siswa::where('kelas_id', $kelas->id)
                ->where('status', 'aktif')
                ->orderBy('nama_lengkap')->get();

            $absensi = AbsensiSiswa::where('kelas_id', $kelas->id)
                ->whereMonth('tanggal', $bulan)
                ->whereYear('tanggal', $tahun)
                ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
                ->get()->groupBy('siswa_id');

            $records = $siswaDiKelas->map(fn($s) => [
                'nis'       => $s->nis,
                'nama'      => $s->nama_lengkap,
                'hadir'     => $absensi->get($s->id, collect())->where('status', 'hadir')->count(),
                'terlambat' => $absensi->get($s->id, collect())->where('status', 'terlambat')->count(),
                'izin'      => $absensi->get($s->id, collect())->where('status', 'izin')->count(),
                'sakit'     => $absensi->get($s->id, collect())->where('status', 'sakit')->count(),
                'alfa'      => $absensi->get($s->id, collect())->where('status', 'alfa')->count(),
            ]);
            $data = ['records' => $records];
        }

        $pdf = Pdf::loadView('pdf.laporan-absensi', array_merge($data, [
            'kelas'         => $kelas,
            'namaJurusan'   => $kelas->jurusan?->nama ?? '-',
            'namaBulan'     => $namaBulan,
            'tahun'         => $tahun,
            'tipe'          => $tipe,
            'tahunAkademik' => $tahunAktif,
        ]))->setPaper('a4', 'portrait');

        $namaFile = "laporan_absensi_{$kelas->nama}_{$namaBulan}_{$tahun}.pdf";
        $namaFile = strtolower(preg_replace('/\s+/', '_', $namaFile));

        return $pdf->download($namaFile);
    }

    // ─── Preview data (untuk React) ──────────────────────────────────────────
    public function preview(Request $request)
    {
        $request->validate([
            'kelas_id' => ['required', 'exists:kelas,id'],
            'bulan'    => ['required', 'integer'],
            'tahun'    => ['required', 'integer'],
            'tipe'     => ['required', 'in:harian,rekap'],
        ]);

        $kelas      = Kelas::with('jurusan')->findOrFail($request->kelas_id);
        $bulan      = (int) $request->bulan;
        $tahun      = (int) $request->tahun;
        $tahunAktif = TahunAkademik::getAktif();

        if ($request->tipe === 'harian') {
            $records = AbsensiSiswa::with('siswa')
                ->where('kelas_id', $kelas->id)
                ->whereMonth('tanggal', $bulan)
                ->whereYear('tanggal', $tahun)
                ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
                ->orderBy('tanggal')->get()
                ->map(fn($a) => [
                    'nama'       => $a->siswa?->nama_lengkap,
                    'nis'        => $a->siswa?->nis,
                    'tanggal'    => $a->tanggal->format('d/m/Y'),
                    'hari'       => $a->tanggal->translatedFormat('D'),
                    'jam_masuk'  => $a->jam_masuk  ? substr($a->jam_masuk, 0, 5)  : '-',
                    'jam_keluar' => $a->jam_keluar ? substr($a->jam_keluar, 0, 5) : '-',
                    'status'     => $a->status,
                    'status_label' => $a->status_label,
                ]);
        } else {
            $siswaDiKelas = Siswa::where('kelas_id', $kelas->id)
                ->where('status', 'aktif')->orderBy('nama_lengkap')->get();

            $absensi = AbsensiSiswa::where('kelas_id', $kelas->id)
                ->whereMonth('tanggal', $bulan)->whereYear('tanggal', $tahun)
                ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
                ->get()->groupBy('siswa_id');

            $records = $siswaDiKelas->map(function ($s) use ($absensi) {
                $r     = $absensi->get($s->id, collect());
                $h     = $r->where('status','hadir')->count();
                $t     = $r->where('status','terlambat')->count();
                $total = $r->count();
                return [
                    'nama'      => $s->nama_lengkap,
                    'nis'       => $s->nis,
                    'hadir'     => $h,
                    'terlambat' => $t,
                    'izin'      => $r->where('status','izin')->count(),
                    'sakit'     => $r->where('status','sakit')->count(),
                    'alfa'      => $r->where('status','alfa')->count(),
                    'total'     => $total,
                    'pct'       => $total > 0 ? round((($h+$t)/$total)*100,1) : 0,
                ];
            });
        }

        return response()->json([
            'records' => $records,
            'kelas'   => $kelas->nama,
            'jurusan' => $kelas->jurusan?->nama,
            'total'   => $records->count(),
        ]);
    }
}
