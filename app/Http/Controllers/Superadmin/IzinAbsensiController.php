<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\AbsensiSiswa;
use App\Models\IzinAbsensi;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IzinAbsensiController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();

        $izin = IzinAbsensi::with(['siswa', 'kelas.jurusan', 'dibuatOleh'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->kelas_id, fn($q) => $q->where('kelas_id', $request->kelas_id))
            ->when($request->jenis, fn($q) => $q->where('jenis', $request->jenis))
            ->when($request->search, fn($q) =>
                $q->whereHas('siswa', fn($s) =>
                    $s->where('nama_lengkap', 'like', "%{$request->search}%")
                )
            )
            ->where('tahun_akademik_id', $tahunAktif?->id)
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Superadmin/IzinAbsensi/Index', [
            'izin'    => $this->formatPagination($izin),
            'kelas'   => Kelas::with('jurusan')
                ->where('tahun_akademik_id', $tahunAktif?->id)
                ->where('is_active', true)
                ->orderBy('nama')
                ->get(['id','nama','jurusan_id'])
                ->map(fn($k) => ['id' => $k->id, 'nama' => $k->nama, 'jurusan' => $k->jurusan?->kode]),
            'siswa'   => Siswa::where('status', 'aktif')
                ->orderBy('nama_lengkap')
                ->get(['id', 'nama_lengkap', 'nis', 'kelas_id']),
            'filters' => $request->only(['status', 'kelas_id', 'jenis', 'search']),
            'summary' => [
                'total'     => IzinAbsensi::where('tahun_akademik_id', $tahunAktif?->id)->count(),
                'pending'   => IzinAbsensi::where('tahun_akademik_id', $tahunAktif?->id)->where('status', 'pending')->count(),
                'disetujui' => IzinAbsensi::where('tahun_akademik_id', $tahunAktif?->id)->where('status', 'disetujui')->count(),
                'ditolak'   => IzinAbsensi::where('tahun_akademik_id', $tahunAktif?->id)->where('status', 'ditolak')->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'siswa_id'        => ['required', 'exists:siswa,id'],
            'tanggal_mulai'   => ['required', 'date'],
            'tanggal_selesai' => ['required', 'date', 'gte:tanggal_mulai'],
            'jenis'           => ['required', 'in:izin,sakit'],
            'keterangan'      => ['required', 'string', 'max:500'],
            'surat_file'      => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:2048'],
        ]);

        $siswa      = Siswa::findOrFail($request->siswa_id);
        $tahunAktif = TahunAkademik::getAktif();
        $suratPath  = null;

        if ($request->hasFile('surat_file')) {
            $suratPath = $request->file('surat_file')
                ->store('izin-surat', 'public');
        }

        IzinAbsensi::create([
            'siswa_id'          => $siswa->id,
            'kelas_id'          => $siswa->kelas_id,
            'tahun_akademik_id' => $tahunAktif?->id,
            'tanggal_mulai'     => $request->tanggal_mulai,
            'tanggal_selesai'   => $request->tanggal_selesai,
            'jenis'             => $request->jenis,
            'keterangan'        => $request->keterangan,
            'surat_file'        => $suratPath,
            'status'            => 'pending',
            'dibuat_oleh'       => auth()->id(),
        ]);

        return back()->with('success', 'Pengajuan izin berhasil dibuat.');
    }

    public function approve(Request $request, IzinAbsensi $izin): RedirectResponse
    {
        $request->validate([
            'catatan_wali' => ['nullable', 'string', 'max:255'],
        ]);

        $izin->update([
            'status'        => 'disetujui',
            'diproses_oleh' => auth()->id(),
            'catatan_wali'  => $request->catatan_wali,
            'diproses_at'   => now(),
        ]);

        // Update absensi siswa untuk semua tanggal izin
        $this->updateAbsensiFromIzin($izin);

        return back()->with('success', 'Izin disetujui dan absensi diperbarui.');
    }

    public function reject(Request $request, IzinAbsensi $izin): RedirectResponse
    {
        $request->validate([
            'catatan_wali' => ['required', 'string', 'max:255'],
        ]);

        $izin->update([
            'status'        => 'ditolak',
            'diproses_oleh' => auth()->id(),
            'catatan_wali'  => $request->catatan_wali,
            'diproses_at'   => now(),
        ]);

        return back()->with('success', 'Izin ditolak.');
    }

    public function destroy(IzinAbsensi $izin): RedirectResponse
    {
        if ($izin->surat_file) {
            \Storage::disk('public')->delete($izin->surat_file);
        }
        $izin->delete();
        return back()->with('success', 'Pengajuan izin dihapus.');
    }

    private function updateAbsensiFromIzin(IzinAbsensi $izin): void
    {
        $tahunAktif = TahunAkademik::getAktif();
        $tanggal    = $izin->tanggal_mulai->copy();

        while ($tanggal->lte($izin->tanggal_selesai)) {
            // Skip Minggu
            if (!$tanggal->isSunday()) {
                AbsensiSiswa::updateOrCreate(
                    ['siswa_id' => $izin->siswa_id, 'tanggal' => $tanggal->toDateString()],
                    [
                        'kelas_id'          => $izin->kelas_id,
                        'tahun_akademik_id' => $tahunAktif?->id,
                        'status'            => $izin->jenis, // izin atau sakit
                        'keterangan'        => $izin->keterangan,
                        'dicatat_oleh'      => auth()->id(),
                    ]
                );
            }
            $tanggal->addDay();
        }
    }
}
