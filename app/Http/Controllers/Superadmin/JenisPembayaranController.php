<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\JenisPembayaran;
use App\Models\Jurusan;
use App\Models\TahunAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class JenisPembayaranController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $tahunId    = $request->tahun_akademik_id ?? $tahunAktif?->id;

        $data = JenisPembayaran::with(['jurusan', 'tahunAkademik'])
            ->when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))
            ->when($request->kategori, fn($q) => $q->where('kategori', $request->kategori))
            ->when($request->search, fn($q) =>
                $q->where('nama', 'like', "%{$request->search}%")
                  ->orWhere('kode', 'like', "%{$request->search}%")
            )
            ->orderBy('kategori')
            ->orderBy('nama')
            ->paginate(15)
            ->withQueryString();

        $summary = [
            'total'    => JenisPembayaran::where('tahun_akademik_id', $tahunId)->count(),
            'aktif'    => JenisPembayaran::where('tahun_akademik_id', $tahunId)->where('is_active', true)->count(),
            'spp'      => JenisPembayaran::where('tahun_akademik_id', $tahunId)->where('kategori', 'spp')->count(),
            'du'       => JenisPembayaran::where('tahun_akademik_id', $tahunId)->where('kategori', 'du')->count(),
            'lainnya'  => JenisPembayaran::where('tahun_akademik_id', $tahunId)->whereIn('kategori', ['seragam', 'kegiatan', 'lainnya'])->count(),
        ];

        return Inertia::render('Superadmin/JenisPembayaran/Index', [
            'data'          => $this->formatPagination($data),
            'jurusan'       => Jurusan::active()->orderBy('nama')->get(['id', 'kode', 'nama']),
            'tahunAkademik' => TahunAkademik::orderByDesc('tahun')->get(['id', 'tahun', 'semester']),
            'tahunAktif'    => $tahunAktif?->only(['id', 'tahun', 'semester']),
            'filters'       => $request->only(['search', 'kategori', 'tahun_akademik_id']),
            'summary'       => $summary,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        JenisPembayaran::create($validated);

        return back()->with('success', 'Jenis pembayaran berhasil ditambahkan.');
    }

    public function update(Request $request, JenisPembayaran $jenisPembayaran): RedirectResponse
    {
        $validated = $request->validate($this->rules($jenisPembayaran->id));

        $jenisPembayaran->update($validated);

        return back()->with('success', 'Jenis pembayaran berhasil diperbarui.');
    }

    public function destroy(JenisPembayaran $jenisPembayaran): RedirectResponse
    {
        // Cek apakah sudah ada tagihan
        if ($jenisPembayaran->tagihan()->exists()) {
            return back()->with('error', 'Tidak bisa dihapus, sudah ada tagihan terkait.');
        }

        $jenisPembayaran->delete();
        return back()->with('success', 'Jenis pembayaran berhasil dihapus.');
    }

    public function toggleStatus(JenisPembayaran $jenisPembayaran): RedirectResponse
    {
        $jenisPembayaran->update(['is_active' => !$jenisPembayaran->is_active]);
        $status = $jenisPembayaran->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "Jenis pembayaran berhasil {$status}.");
    }

    private function rules(?int $ignoreId = null): array
    {
        return [
            'kode' => [
                'required', 'string', 'max:20',
                Rule::unique('jenis_pembayaran', 'kode')
                    ->ignore($ignoreId)->whereNull('deleted_at'),
            ],
            'nama'              => ['required', 'string', 'max:100'],
            'kategori'          => ['required', 'in:spp,du,seragam,kegiatan,lainnya'],
            'periode'           => ['required', 'in:bulanan,semester,tahunan,sekali'],
            'jumlah'            => ['required', 'numeric', 'min:1000'],
            'tahun_akademik_id' => ['required', 'exists:tahun_akademik,id'],
            'jurusan_id'        => ['nullable', 'exists:jurusan,id'],
            'tingkat'           => ['nullable', 'in:X,XI,XII'],
            'deskripsi'         => ['nullable', 'string', 'max:255'],
            'is_active'         => ['boolean'],
        ];
    }
}
