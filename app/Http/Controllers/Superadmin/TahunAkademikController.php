<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\TahunAkademikRequest;
use App\Models\TahunAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TahunAkademikController extends Controller
{
    public function index(): Response
    {
        $tahunAkademik = TahunAkademik::orderByDesc('tahun')
            ->orderBy('semester')
            ->get()
            ->map(fn($ta) => [
                'id'              => $ta->id,
                'tahun'           => $ta->tahun,
                'semester'        => $ta->semester,
                'semester_label'  => $ta->semester_label,
                'nama_lengkap'    => $ta->nama_lengkap,
                'tanggal_mulai'   => $ta->tanggal_mulai->format('Y-m-d'),
                'tanggal_selesai' => $ta->tanggal_selesai->format('Y-m-d'),
                'tanggal_mulai_label'   => $ta->tanggal_mulai->translatedFormat('d F Y'),
                'tanggal_selesai_label' => $ta->tanggal_selesai->translatedFormat('d F Y'),
                'is_aktif'        => $ta->is_aktif,
                'status'          => $ta->status,
                // Di controller, ganti bagian durasi
                'durasi' => $this->formatDurasi($ta->tanggal_mulai, $ta->tanggal_selesai),
                'keterangan'      => $ta->keterangan,
            ]);

        return Inertia::render('Superadmin/TahunAkademik/Index', [
            'tahunAkademik' => $tahunAkademik,
            'aktif'         => TahunAkademik::getAktif()?->id,
        ]);
    }

    public function store(TahunAkademikRequest $request): RedirectResponse
    {
        // Cek duplikat tahun + semester
        $exists = TahunAkademik::where('tahun', $request->tahun)
            ->where('semester', $request->semester)
            ->exists();

        if ($exists) {
            return back()->withErrors([
                'tahun' => "Tahun akademik {$request->tahun} Semester {$request->semester} sudah ada.",
            ]);
        }

        TahunAkademik::create($request->validated());

        return back()->with('success', 'Tahun akademik berhasil ditambahkan.');
    }

    public function update(TahunAkademikRequest $request, TahunAkademik $tahunAkademik): RedirectResponse
    {
        // Cek duplikat (exclude self)
        $exists = TahunAkademik::where('tahun', $request->tahun)
            ->where('semester', $request->semester)
            ->where('id', '!=', $tahunAkademik->id)
            ->exists();

        if ($exists) {
            return back()->withErrors([
                'tahun' => "Tahun akademik {$request->tahun} Semester {$request->semester} sudah ada.",
            ]);
        }

        $tahunAkademik->update($request->validated());

        return back()->with('success', 'Tahun akademik berhasil diperbarui.');
    }

    public function destroy(TahunAkademik $tahunAkademik): RedirectResponse
    {
        if ($tahunAkademik->is_aktif) {
            return back()->with('error', 'Tahun akademik aktif tidak dapat dihapus.');
        }

        $tahunAkademik->delete();

        return back()->with('success', 'Tahun akademik berhasil dihapus.');
    }

    public function setAktif(TahunAkademik $tahunAkademik): RedirectResponse
    {
        // Nonaktifkan semua dulu
        TahunAkademik::where('is_aktif', true)->update(['is_aktif' => false]);

        // Aktifkan yang dipilih
        $tahunAkademik->update(['is_aktif' => true]);

        return back()->with('success', "{$tahunAkademik->nama_lengkap} ditetapkan sebagai tahun akademik aktif.");
    }

    private function formatDurasi($mulai, $selesai): string
    {
        $diff = $mulai->diff($selesai);
        
        $bulan = ($diff->y * 12) + $diff->m;
        $hari  = $diff->d;

        if ($bulan > 0 && $hari > 0) {
            return "{$bulan} bulan {$hari} hari";
        } elseif ($bulan > 0) {
            return "{$bulan} bulan";
        } else {
            return "{$hari} hari";
        }
    }
}