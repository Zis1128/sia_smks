<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Http\Requests\KelasRequest;
use App\Models\Jurusan;
use App\Models\Kelas;
use App\Models\TahunAkademik;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KelasController extends Controller
{
    use WithPagination;
    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();

        $kelas = Kelas::with(['jurusan', 'tahunAkademik', 'waliKelas'])
            ->withCount('siswa')
            ->when($request->search, fn($q) =>
                $q->where('nama', 'like', "%{$request->search}%")
            )
            ->when($request->jurusan_id, fn($q) =>
                $q->where('jurusan_id', $request->jurusan_id)
            )
            ->when($request->tingkat, fn($q) =>
                $q->where('tingkat', $request->tingkat)
            )
            ->when(
                $request->tahun_akademik_id,
                fn($q) => $q->where('tahun_akademik_id', $request->tahun_akademik_id),
                fn($q) => $tahunAktif ? $q->where('tahun_akademik_id', $tahunAktif->id) : $q
            )
            ->orderBy('tingkat')
            ->orderBy('nama')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Superadmin/Kelas/Index', [
            'kelas'          => $this->formatPagination($kelas),
            'jurusan'        => Jurusan::active()->orderBy('nama')->get(['id', 'kode', 'nama']),
            'tahunAkademik'  => TahunAkademik::orderByDesc('tahun')->get(['id', 'tahun', 'semester']),
            'guru'           => User::role('guru')->orWhereHas('roles', fn($q) => $q->where('name', 'wali_kelas'))
                                    ->orderBy('name')->get(['id', 'name']),
            'tahunAktif'     => $tahunAktif?->only(['id', 'tahun', 'semester']),
            'filters'        => $request->only(['search', 'jurusan_id', 'tingkat', 'tahun_akademik_id']),
            'summary' => [                                        // ← tambah
        'total'     => \App\Models\Kelas::count(),
        'kelas_x'   => \App\Models\Kelas::where('tingkat', 10)->count(),
        'kelas_xi'  => \App\Models\Kelas::where('tingkat', 11)->count(),
        'kelas_xii' => \App\Models\Kelas::where('tingkat', 12)->count(),
    ],
        ]);
    }

    public function store(KelasRequest $request): RedirectResponse
    {
    $tingkatMap = ['10' => 'X', '11' => 'XI', '12' => 'XII', 'X' => 'X', 'XI' => 'XI', 'XII' => 'XII'];
    
    Kelas::create(array_merge($request->validated(), [
        'tingkat' => $tingkatMap[$request->tingkat] ?? $request->tingkat,
    ]));
    
    return back()->with('success', 'Kelas berhasil ditambahkan.');
    }

  public function update(Request $request, Kelas $kelas): RedirectResponse
    {
    $sudahAda = Kelas::where('nama', $request->nama)
        ->where('tahun_akademik_id', $request->tahun_akademik_id)
        ->where('id', '!=', $kelas->id)
        ->exists();

    if ($sudahAda) {
        return back()->withErrors(['nama' => 'Nama kelas sudah ada di tahun akademik ini.'])->withInput();
    }

    $waliLama = $kelas->wali_kelas_id;          // User ID wali lama
    $waliBaru = $request->wali_kelas_id ?: null; // User ID wali baru

    $kelas->update([
        'nama'              => $request->nama,
        'tingkat'           => (int) $request->tingkat,
        'jurusan_id'        => $request->jurusan_id,
        'tahun_akademik_id' => $request->tahun_akademik_id,
        'wali_kelas_id'     => $waliBaru,
        'kapasitas'         => $request->kapasitas,
        'is_active'         => $request->boolean('is_active', true),
    ]);

    // ── Auto assign role wali_kelas ke user baru ──────────────────────────
    if ($waliBaru && $waliBaru !== $waliLama) {
        $userBaru = \App\Models\User::find($waliBaru);
        $userBaru?->assignRole('wali_kelas');
    }

    // ── Auto remove role wali_kelas dari user lama ────────────────────────
    // (hanya jika dia tidak jadi wali kelas di kelas lain)
    if ($waliLama && $waliLama !== $waliBaru) {
        $masihJadiWali = Kelas::where('wali_kelas_id', $waliLama)
            ->where('id', '!=', $kelas->id)
            ->exists();

        if (!$masihJadiWali) {
            $userLama = \App\Models\User::find($waliLama);
            $userLama?->removeRole('wali_kelas');
        }
    }

    return back()->with('success', 'Kelas berhasil diperbarui.');
    }

    public function destroy(Kelas $kelas): RedirectResponse
    {
        if ($kelas->siswa()->count() > 0) {
            return back()->with('error', 'Kelas tidak dapat dihapus karena masih memiliki siswa.');
        }
        $kelas->delete();
        return back()->with('success', 'Kelas berhasil dihapus.');
    }

    public function generateKelas(Request $request): RedirectResponse
    {
        $request->validate([
            'tahun_akademik_id' => ['required', 'exists:tahun_akademik,id'],
            'jurusan_ids'       => ['required', 'array'],
            'jurusan_ids.*'     => ['exists:jurusan,id'],
            'jumlah_per_tingkat'=> ['required', 'integer', 'min:1', 'max:10'],
        ]);

        $jurusan  = Jurusan::whereIn('id', $request->jurusan_ids)->get();
        $tingkats = [10, 11, 12];
        $created  = 0;

        foreach ($jurusan as $j) {
            foreach ($tingkats as $tingkat) {
                $tingkatRomawiMap = [10 => 'X', 11 => 'XI', 12 => 'XII'];
                $tingkatLabel     = $tingkatRomawiMap[$tingkat];
                for ($i = 1; $i <= $request->jumlah_per_tingkat; $i++) {
                    $nama = "{$tingkatLabel} {$j->kode} {$i}";
                    $exists = Kelas::where('nama', $nama)
                        ->where('tahun_akademik_id', $request->tahun_akademik_id)
                        ->exists();
                    if (!$exists) {
                        Kelas::create([
                            'nama'              => $nama,
                            'tingkat'           => $tingkat,
                            'jurusan_id'        => $j->id,
                            'tahun_akademik_id' => $request->tahun_akademik_id,
                            'kapasitas'         => 36,
                            'is_active'         => true,
                        ]);
                        $created++;
                    }
                }
            }
        }

        return back()->with('success', "{$created} kelas berhasil digenerate.");
    }
}