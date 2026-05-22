<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\Alumni;
use App\Models\Jurusan;
use App\Models\Siswa;
use App\Models\Kelas;  
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AlumniController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $perPage = in_array((int)$request->per_page, [15,25,50,100]) ? (int)$request->per_page : 15;

        // Ambil semua tahun lulus yang ada untuk filter
        $tahunList = Alumni::select('tahun_lulus')
            ->distinct()->orderByDesc('tahun_lulus')
            ->pluck('tahun_lulus');

        $alumni = Alumni::with(['siswa.kelas', 'jurusan'])
            ->when($request->search, fn($q) =>
                $q->whereHas('siswa', fn($s) =>
                    $s->where('nama_lengkap', 'like', "%{$request->search}%")
                      ->orWhere('nis', 'like', "%{$request->search}%")
                )
                ->orWhere('nama_instansi', 'like', "%{$request->search}%")
            )
            ->when($request->tahun_lulus, fn($q) => $q->where('tahun_lulus', $request->tahun_lulus))
            ->when($request->jurusan_id,  fn($q) => $q->where('jurusan_id',  $request->jurusan_id))
            ->when($request->status,      fn($q) => $q->where('status',      $request->status))
            ->orderByDesc('tahun_lulus')
            ->orderBy(
                Siswa::select('nama_lengkap')->whereColumn('siswa.id', 'alumni.siswa_id')
            )
            ->paginate($perPage)
            ->withQueryString();

        $transformed = $alumni->getCollection()->map(fn($a) => [
            'id'            => $a->id,
            'siswa_id'      => $a->siswa_id,
            'nama_lengkap'  => $a->siswa?->nama_lengkap,
            'nis'           => $a->siswa?->nis,
            'foto_url'      => $a->siswa?->foto_url,
            'jenis_kelamin' => $a->siswa?->jenis_kelamin,
            'tahun_lulus'   => $a->tahun_lulus,
            'nomor_ijazah'  => $a->nomor_ijazah,
            'status'        => $a->status,
            'nama_instansi' => $a->nama_instansi,
            'bidang'        => $a->bidang,
            'kota'          => $a->kota,
            'kontak_terkini'=> $a->kontak_terkini,
            'keterangan'    => $a->keterangan,
            'jurusan'       => $a->jurusan ? [
                'id'   => $a->jurusan->id,
                'nama' => $a->jurusan->nama,
                'kode' => $a->jurusan->kode,
            ] : null,
            'kelas_terakhir' => $a->siswa?->kelas?->nama,
        ]);
        $alumni->setCollection($transformed);

        // Summary statistik
        $summary = [
            'total'           => Alumni::count(),
            'bekerja'         => Alumni::where('status', 'bekerja')->count(),
            'kuliah'          => Alumni::where('status', 'kuliah')->count(),
            'wirausaha'       => Alumni::where('status', 'wirausaha')->count(),
            'tidak_diketahui' => Alumni::where('status', 'tidak_diketahui')->count(),
        ];

        // Statistik per tahun untuk chart
        $perTahun = Alumni::select('tahun_lulus', DB::raw('count(*) as total'))
            ->groupBy('tahun_lulus')
            ->orderBy('tahun_lulus')
            ->get()
            ->map(fn($r) => ['tahun' => $r->tahun_lulus, 'total' => $r->total]);

        // Statistik per status per tahun
        $perStatusTahun = Alumni::select('tahun_lulus', 'status', DB::raw('count(*) as total'))
            ->groupBy('tahun_lulus', 'status')
            ->orderBy('tahun_lulus')
            ->get();

        return Inertia::render('Superadmin/Alumni/Index', [
            'alumniList'  => $this->formatPagination($alumni),
            'jurusanList' => Jurusan::active()->orderBy('nama')->get(['id','kode','nama']),
            'tahunList'   => $tahunList,
            'filters'     => $request->only(['search','tahun_lulus','jurusan_id','status','per_page']),
            'summary'     => $summary,
            'perTahun'    => $perTahun,
            'kelasList' => Kelas::where('is_active', true)   // ← tambah ini
        ->orderBy('tingkat')->orderBy('nama')
        ->get(['id','nama','tingkat']),

        ]);
    }

    /**
     * Import otomatis dari siswa yang berstatus lulus
     */
    public function importFromSiswa(Request $request): RedirectResponse
    {
        $tahun = $request->tahun_lulus ?? date('Y');

        $siswaLulus = Siswa::where('status', 'lulus')
            ->whereDoesntHave('alumni')
            ->with('jurusan')
            ->get();

        if ($siswaLulus->isEmpty()) {
            return back()->with('error', 'Tidak ada siswa lulus yang belum terdaftar sebagai alumni.');
        }

        $imported = 0;
        foreach ($siswaLulus as $siswa) {
            Alumni::create([
                'siswa_id'   => $siswa->id,
                'jurusan_id' => $siswa->jurusan_id,
                'tahun_lulus'=> $tahun,
                'status'     => 'tidak_diketahui',
            ]);
            $imported++;
        }

        return back()->with('success', "{$imported} alumni berhasil diimport dari data siswa lulus.");
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'siswa_id'      => ['required', 'exists:siswa,id', 'unique:alumni,siswa_id'],
            'tahun_lulus'   => ['required', 'string', 'max:10'],
            'nomor_ijazah'  => ['nullable', 'string', 'max:100'],
            'status'        => ['required', 'in:bekerja,kuliah,wirausaha,tidak_diketahui'],
            'nama_instansi' => ['nullable', 'string', 'max:150'],
            'bidang'        => ['nullable', 'string', 'max:100'],
            'kota'          => ['nullable', 'string', 'max:100'],
            'kontak_terkini'=> ['nullable', 'string', 'max:30'],
            'keterangan'    => ['nullable', 'string'],
        ]);

        $siswa = Siswa::findOrFail($request->siswa_id);

        Alumni::create([
            'siswa_id'      => $siswa->id,
            'jurusan_id'    => $siswa->jurusan_id,
            'tahun_lulus'   => $request->tahun_lulus,
            'nomor_ijazah'  => $request->nomor_ijazah,
            'status'        => $request->status,
            'nama_instansi' => $request->nama_instansi,
            'bidang'        => $request->bidang,
            'kota'          => $request->kota,
            'kontak_terkini'=> $request->kontak_terkini,
            'keterangan'    => $request->keterangan,
        ]);

        return back()->with('success', "Alumni {$siswa->nama_lengkap} berhasil ditambahkan.");
    }

    public function update(Request $request, Alumni $alumni): RedirectResponse
    {
        $request->validate([
            'tahun_lulus'   => ['required', 'string', 'max:10'],
            'nomor_ijazah'  => ['nullable', 'string', 'max:100'],
            'status'        => ['required', 'in:bekerja,kuliah,wirausaha,tidak_diketahui'],
            'nama_instansi' => ['nullable', 'string', 'max:150'],
            'bidang'        => ['nullable', 'string', 'max:100'],
            'kota'          => ['nullable', 'string', 'max:100'],
            'kontak_terkini'=> ['nullable', 'string', 'max:30'],
            'keterangan'    => ['nullable', 'string'],
        ]);

        $alumni->update($request->only([
            'tahun_lulus', 'nomor_ijazah', 'status',
            'nama_instansi', 'bidang', 'kota',
            'kontak_terkini', 'keterangan',
        ]));

        return back()->with('success', 'Data alumni berhasil diperbarui.');
    }

    public function destroy(Alumni $alumni): RedirectResponse
    {
        $nama = $alumni->siswa?->nama_lengkap ?? 'Alumni';
        $alumni->delete();
        return back()->with('success', "{$nama} berhasil dihapus dari data alumni.");
    }

    public function exportPdf(Request $request)
    {
        $alumniList = Alumni::with(['siswa', 'jurusan'])
            ->when($request->tahun_lulus, fn($q) => $q->where('tahun_lulus', $request->tahun_lulus))
            ->when($request->jurusan_id,  fn($q) => $q->where('jurusan_id',  $request->jurusan_id))
            ->when($request->status,      fn($q) => $q->where('status',      $request->status))
            ->orderByDesc('tahun_lulus')
            ->get();

        $pdf = Pdf::loadView('pdf.daftar_alumni', [
            'alumniList' => $alumniList,
            'tanggal'    => now()->translatedFormat('d F Y'),
            'filter'     => [
                'tahun'   => $request->tahun_lulus ?? 'Semua Angkatan',
                'jurusan' => $request->jurusan_id
                    ? Jurusan::find($request->jurusan_id)?->nama
                    : 'Semua Jurusan',
                'status'  => $request->status ?? 'Semua Status',
            ],
        ])
        ->setPaper('a4', 'landscape')
        ->setOption('defaultFont', 'Arial')
        ->setOption('isHtml5ParserEnabled', true);

        $filename = 'Daftar_Alumni_' . ($request->tahun_lulus ?? 'Semua') . '.pdf';
        return $pdf->download($filename);
    }

    public function exportExcel(Request $request)
    {
        $alumniList = Alumni::with(['siswa', 'jurusan'])
            ->when($request->tahun_lulus, fn($q) => $q->where('tahun_lulus', $request->tahun_lulus))
            ->when($request->jurusan_id,  fn($q) => $q->where('jurusan_id',  $request->jurusan_id))
            ->when($request->status,      fn($q) => $q->where('status',      $request->status))
            ->orderByDesc('tahun_lulus')
            ->get();

        $filename = 'Daftar_Alumni_' . date('Ymd') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($alumniList) {
            $file = fopen('php://output', 'w');
            fputs($file, "\xEF\xBB\xBF");
            fputcsv($file, ['No','NIS','Nama Lengkap','Jurusan','Tahun Lulus','No. Ijazah','Status','Instansi/Kampus','Bidang/Posisi','Kota','Kontak Terkini','Keterangan']);
            foreach ($alumniList as $i => $a) {
                fputcsv($file, [
                    $i + 1,
                    $a->siswa?->nis,
                    $a->siswa?->nama_lengkap,
                    $a->jurusan?->nama,
                    $a->tahun_lulus,
                    $a->nomor_ijazah,
                    match($a->status) {
                        'bekerja'         => 'Bekerja',
                        'kuliah'          => 'Kuliah',
                        'wirausaha'       => 'Wirausaha',
                        default           => 'Tidak Diketahui',
                    },
                    $a->nama_instansi,
                    $a->bidang,
                    $a->kota,
                    $a->kontak_terkini,
                    $a->keterangan,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Siswa yang belum jadi alumni (untuk form tambah)
     */
    public function getSiswaLulus(Request $request)
    {
        $siswa = Siswa::whereDoesntHave('alumni')
            ->where('status', 'lulus')
            ->when($request->search, fn($q) =>
                $q->where('nama_lengkap', 'like', "%{$request->search}%")
                  ->orWhere('nis', 'like', "%{$request->search}%")
            )
            ->select(['id','nis','nama_lengkap','jurusan_id'])
            ->with('jurusan:id,nama,kode')
            ->limit(20)
            ->get();

        return response()->json($siswa);
    }

    /**
 * Preview siswa yang akan diluluskan
 */
public function previewKelulusan(Request $request)
{
    $request->validate([
        'kelas_id' => ['required', 'exists:kelas,id'],
    ]);

    $siswa = Siswa::where('kelas_id', $request->kelas_id)
        ->where('status', 'aktif')
        ->whereDoesntHave('alumni')
        ->with('jurusan:id,nama,kode')
        ->orderBy('nama_lengkap')
        ->get(['id', 'nis', 'nama_lengkap', 'jenis_kelamin', 'jurusan_id'])
        ->map(fn($s) => [
            'id'            => $s->id,
            'nis'           => $s->nis,
            'nama_lengkap'  => $s->nama_lengkap,
            'jenis_kelamin' => $s->jenis_kelamin,
            'jurusan'       => $s->jurusan?->kode,
        ]);

    return response()->json([
        'siswa' => $siswa,
        'total' => $siswa->count(),
    ]);
}

/**
 * Proses kelulusan massal
 */
public function prosesKelulusan(Request $request): RedirectResponse
{
    $request->validate([
        'kelas_id'    => ['required', 'exists:kelas,id'],
        'tahun_lulus' => ['required', 'string', 'max:10'],
        'siswa_ids'   => ['required', 'array', 'min:1'],
        'siswa_ids.*' => ['integer', 'exists:siswa,id'],
    ]);

    $kelas = Kelas::findOrFail($request->kelas_id);

    DB::beginTransaction();
    try {
        $lulus   = 0;
        $skipped = 0;

        foreach ($request->siswa_ids as $siswaId) {
            $siswa = Siswa::find($siswaId);
            if (!$siswa) continue;

            // Update status siswa → lulus
            $siswa->update(['status' => 'lulus']);

            // Buat record alumni kalau belum ada
            $existing = Alumni::where('siswa_id', $siswa->id)->first();
            if (!$existing) {
                Alumni::create([
                    'siswa_id'    => $siswa->id,
                    'jurusan_id'  => $siswa->jurusan_id,
                    'tahun_lulus' => $request->tahun_lulus,
                    'status'      => 'tidak_diketahui',
                ]);
                $lulus++;
            } else {
                $skipped++;
            }
        }

        DB::commit();

        $msg = "{$lulus} siswa berhasil diluluskan dari kelas {$kelas->nama}.";
        if ($skipped > 0) $msg .= " {$skipped} sudah terdaftar sebagai alumni.";

        return back()->with('success', $msg);

    } catch (\Exception $e) {
        DB::rollBack();
        return back()->with('error', 'Gagal proses kelulusan: ' . $e->getMessage());
    }
}
}