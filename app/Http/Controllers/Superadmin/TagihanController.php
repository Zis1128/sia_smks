<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\JenisPembayaran;
use App\Models\Kelas;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use App\Services\TagihanService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TagihanController extends Controller
{
    use WithPagination;

    public function __construct(private TagihanService $service) {}

    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $tahunId    = $request->tahun_akademik_id ?? $tahunAktif?->id;

        $tagihan = Tagihan::with(['siswa', 'jenisPembayaran', 'kelas.jurusan'])
            ->when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))
            ->when($request->kelas_id,   fn($q) => $q->where('kelas_id', $request->kelas_id))
            ->when($request->status,     fn($q) => $q->where('status', $request->status))
            ->when($request->bulan,      fn($q) => $q->where('bulan', $request->bulan))
            ->when($request->kategori,   fn($q) =>
                $q->whereHas('jenisPembayaran', fn($j) => $j->where('kategori', $request->kategori))
            )
            ->when($request->search, fn($q) =>
                $q->where('kode_tagihan', 'like', "%{$request->search}%")
                  ->orWhereHas('siswa', fn($s) =>
                    $s->where('nama_lengkap', 'like', "%{$request->search}%")
                      ->orWhere('nis', 'like', "%{$request->search}%")
                  )
            )
            ->latest()
            ->paginate(20)
            ->withQueryString();

        // Summary
        $baseQuery = Tagihan::where('tahun_akademik_id', $tahunId ?? 0);
        $summary   = [
            'total'       => (clone $baseQuery)->count(),
            'belum_lunas' => (clone $baseQuery)->where('status', 'belum_lunas')->count(),
            'sebagian'    => (clone $baseQuery)->where('status', 'sebagian')->count(),
            'lunas'       => (clone $baseQuery)->where('status', 'lunas')->count(),
            'total_nominal'   => (clone $baseQuery)->sum('jumlah'),
            'total_terkumpul' => (clone $baseQuery)->sum('jumlah_bayar'),
        ];

        return Inertia::render('Superadmin/Tagihan/Index', [
            'tagihan'       => $this->formatPagination($tagihan),
            'kelas'         => Kelas::with('jurusan')
                ->where('tahun_akademik_id', $tahunId ?? 0)
                ->orderBy('tingkat')->orderBy('nama')
                ->get(['id','nama','tingkat','jurusan_id'])
                ->map(fn($k) => ['id' => $k->id, 'nama' => $k->nama, 'jurusan' => $k->jurusan?->kode]),
            'jenisPembayaran' => JenisPembayaran::active()
                ->where('tahun_akademik_id', $tahunId ?? 0)
                ->orderBy('kategori')->orderBy('nama')
                ->get(['id','kode','nama','kategori','periode','jumlah']),
            'tahunAkademik' => TahunAkademik::orderByDesc('tahun')->get(['id','tahun','semester']),
            'tahunAktif'    => $tahunAktif?->only(['id','tahun','semester']),
            'filters'       => $request->only(['search','status','kelas_id','bulan','kategori','tahun_akademik_id']),
            'summary'       => $summary,
        ]);
    }

    // ─── Generate SPP bulanan ─────────────────────────────────────────────────

    public function generateSPP(Request $request): RedirectResponse
    {
        $request->validate([
            'bulan'             => ['required', 'integer', 'min:1', 'max:12'],
            'tahun'             => ['required', 'integer', 'min:2020'],
            'kelas_id'          => ['nullable', 'exists:kelas,id'],
            'tahun_akademik_id' => ['nullable', 'exists:tahun_akademik,id'],
        ]);

        $result = $this->service->generateSPP(
            (int) $request->bulan,
            (int) $request->tahun,
            $request->kelas_id ? (int) $request->kelas_id : null,
            $request->tahun_akademik_id ? (int) $request->tahun_akademik_id : null,
        );

        $key = $result['success'] ? 'success' : 'error';
        return back()->with($key, $result['message'] . " (Skip: {$result['skipped']})");
    }

    // ─── Generate tagihan non-SPP ─────────────────────────────────────────────

    public function generateTagihan(Request $request): RedirectResponse
    {
        $request->validate([
            'jenis_pembayaran_id' => ['required', 'exists:jenis_pembayaran,id'],
            'kelas_id'            => ['nullable', 'exists:kelas,id'],
            'tahun_akademik_id'   => ['nullable', 'exists:tahun_akademik,id'],
        ]);

        $result = $this->service->generateTagihan(
            (int) $request->jenis_pembayaran_id,
            $request->kelas_id ? (int) $request->kelas_id : null,
            $request->tahun_akademik_id ? (int) $request->tahun_akademik_id : null,
        );

        $key = $result['success'] ? 'success' : 'error';
        return back()->with($key, $result['message'] . " (Skip: {$result['skipped']})");
    }

    // ─── Edit tagihan manual ──────────────────────────────────────────────────

    public function update(Request $request, Tagihan $tagihan): RedirectResponse
    {
        $request->validate([
            'jumlah'      => ['required', 'numeric', 'min:0'],
            'diskon'      => ['nullable', 'numeric', 'min:0'],
            'jatuh_tempo' => ['nullable', 'date'],
            'keterangan'  => ['nullable', 'string', 'max:255'],
        ]);

        $tagihan->update($request->only(['jumlah', 'diskon', 'jatuh_tempo', 'keterangan']));
        $tagihan->updateStatus();

        return back()->with('success', 'Tagihan berhasil diperbarui.');
    }

    // ─── Hapus tagihan ────────────────────────────────────────────────────────

    public function destroy(Tagihan $tagihan): RedirectResponse
    {
        if ($tagihan->jumlah_bayar > 0) {
            return back()->with('error', 'Tagihan yang sudah dibayar tidak bisa dihapus.');
        }
        $tagihan->delete();
        return back()->with('success', 'Tagihan berhasil dihapus.');
    }
}
