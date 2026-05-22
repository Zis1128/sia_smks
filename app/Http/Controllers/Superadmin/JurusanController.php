<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Http\Requests\JurusanRequest;
use App\Models\Jurusan;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JurusanController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $jurusan = Jurusan::with('kepalaJurusan')
            ->when($request->search, fn($q) =>
                $q->where('nama', 'like', "%{$request->search}%")
                  ->orWhere('kode', 'like', "%{$request->search}%")
            )
            ->when($request->status !== null, fn($q) =>
                $q->where('is_active', $request->boolean('status'))
            )
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Superadmin/Jurusan/Index', [
            'jurusan' => $this->formatPagination($jurusan),
            'filters' => $request->only(['search', 'status']),
            'summary' => [                                    // ← tambah ini
            'total'       => \App\Models\Jurusan::count(),
            'aktif'       => \App\Models\Jurusan::where('is_active', true)->count(),
            'total_kelas' => \App\Models\Kelas::count(),
            'ditampilkan' => \App\Models\Jurusan::where('is_active', true)->count(),
            
        ],
    
        ]);
    }

   public function store(JurusanRequest $request): RedirectResponse
{
    $data = $request->validated();

    if ($request->hasFile('foto')) {
        $data['foto'] = $request->file('foto')->store('jurusan', 'public');
    }

    Jurusan::create($data);

    return redirect()->route('superadmin.jurusan.index')
        ->with('success', 'Jurusan berhasil ditambahkan.');
}

public function update(JurusanRequest $request, Jurusan $jurusan): RedirectResponse
{
    $data = $request->validated();

    if ($request->hasFile('foto')) {
        if ($jurusan->foto) {
            \Storage::disk('public')->delete($jurusan->foto);
        }
        $data['foto'] = $request->file('foto')->store('jurusan', 'public');
    }

    $jurusan->update($data);

    return redirect()->route('superadmin.jurusan.index')
        ->with('success', 'Jurusan berhasil diperbarui.');
        
        
}

    public function destroy(Jurusan $jurusan): RedirectResponse
    {
        // Cek apakah masih ada kelas aktif
        if ($jurusan->kelas()->count() > 0) {
            return back()->with('error', 'Jurusan tidak dapat dihapus karena masih memiliki kelas.');
        }

        $jurusan->delete();

        return back()->with('success', 'Jurusan berhasil dihapus.');
    }

    public function toggleStatus(Jurusan $jurusan): RedirectResponse
    {
        $jurusan->update(['is_active' => !$jurusan->is_active]);

        $status = $jurusan->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "Jurusan berhasil {$status}.");
    }
}