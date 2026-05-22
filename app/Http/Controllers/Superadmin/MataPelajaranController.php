<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Http\Requests\MataPelajaranRequest;
use App\Models\Jurusan;
use App\Models\MataPelajaran;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MataPelajaranController extends Controller
{
    use WithPagination;
    public function index(Request $request): Response
    {
        $mapel = MataPelajaran::with('jurusan')
            ->when($request->search, fn($q) =>
                $q->where('nama', 'like', "%{$request->search}%")
                  ->orWhere('kode', 'like', "%{$request->search}%")
            )
            ->when($request->jenis, fn($q) =>
                $q->where('jenis', $request->jenis)
            )
            ->when($request->jurusan_id, fn($q) =>
                $request->jurusan_id === 'umum'
                    ? $q->whereNull('jurusan_id')
                    : $q->where('jurusan_id', $request->jurusan_id)
            )
            ->orderBy('jenis')
            ->orderBy('nama')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Superadmin/MataPelajaran/Index', [
            'mapel'   => $this->formatPagination($mapel),
            'jurusan' => Jurusan::active()->orderBy('nama')->get(['id', 'kode', 'nama']),
            'filters' => $request->only(['search', 'jenis', 'jurusan_id']),
            'summary' => [
                'total'     => MataPelajaran::count(),
                'umum'      => MataPelajaran::where('jenis', 'umum')->count(),
                'produktif' => MataPelajaran::where('jenis', 'produktif')->count(),
                'mulok'     => MataPelajaran::where('jenis', 'mulok')->count(),
                'aktif'     => MataPelajaran::where('is_active', true)->count(),
            ],
        ]);
    }

    public function store(MataPelajaranRequest $request): RedirectResponse
    {
        $data = $request->validated();
        // Mapel umum tidak perlu jurusan_id
        if ($data['jenis'] === 'umum') {
            $data['jurusan_id'] = null;
        }
        MataPelajaran::create($data);
        return back()->with('success', 'Mata pelajaran berhasil ditambahkan.');
    }

    public function update(MataPelajaranRequest $request, MataPelajaran $mataPelajaran): RedirectResponse
    {
        $data = $request->validated();
        if ($data['jenis'] === 'umum') {
            $data['jurusan_id'] = null;
        }
        $mataPelajaran->update($data);
        return back()->with('success', 'Mata pelajaran berhasil diperbarui.');
    }

    public function destroy(MataPelajaran $mataPelajaran): RedirectResponse
    {
        $mataPelajaran->delete();
        return back()->with('success', 'Mata pelajaran berhasil dihapus.');
    }

    public function toggleStatus(MataPelajaran $mataPelajaran): RedirectResponse
    {
        $mataPelajaran->update(['is_active' => !$mataPelajaran->is_active]);
        $status = $mataPelajaran->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "Mata pelajaran berhasil {$status}.");
    }
}