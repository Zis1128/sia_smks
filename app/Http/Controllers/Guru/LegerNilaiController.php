<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\Kelas;
use App\Models\NilaiSiswa;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LegerNilaiController extends Controller
{
    /**
     * Leger nilai kelas wali kelas
     */
    public function index(Request $request): Response
    {
        $user       = auth()->user();
        $tahunAktif = TahunAkademik::getAktif();

        // Cari kelas yang diampu wali kelas ini
        $kelas = Kelas::with('jurusan')
            ->where('wali_kelas_id', $user->id)
            ->first();

        $semester = $request->semester ?? $tahunAktif?->semester ?? 1;

        $leger = [];

        if ($kelas) {
            $siswaList = Siswa::where('kelas_id', $kelas->id)
                ->where('status', 'aktif')
                ->orderBy('nama_lengkap')
                ->get();

            // Ambil semua nilai di kelas ini
            $nilaiAll = NilaiSiswa::with('mataPelajaran')
                ->where('kelas_id', $kelas->id)
                ->where('tahun_akademik_id', $tahunAktif?->id)
                ->where('semester', $semester)
                ->get();

            // Daftar mapel unik
            $mapelList = $nilaiAll->pluck('mataPelajaran')
                ->unique('id')
                ->sortBy('nama')
                ->values()
                ->map(fn($m) => ['id' => $m->id, 'nama' => $m->nama, 'kode' => $m->kode]);

            // Grup nilai per siswa
            $nilaiPerSiswa = $nilaiAll->groupBy('siswa_id');

            $leger = $siswaList->map(function ($siswa) use ($nilaiPerSiswa, $mapelList) {
                $nilaiSiswa = $nilaiPerSiswa->get($siswa->id, collect());
                $nilaiByMapel = $nilaiSiswa->keyBy('mata_pelajaran_id');

                $mapelNilai = $mapelList->map(fn($mapel) => [
                    'mata_pelajaran_id' => $mapel['id'],
                    'nilai_akhir'       => $nilaiByMapel->get($mapel['id'])?->nilai_akhir,
                    'predikat'          => $nilaiByMapel->get($mapel['id'])?->predikat,
                    'status'            => $nilaiByMapel->get($mapel['id'])?->status ?? 'belum',
                ]);

                // Rata-rata semua mapel
                $nilaiAngka = $mapelNilai->pluck('nilai_akhir')->filter()->values();
                $rataRata   = $nilaiAngka->count() > 0 ? round($nilaiAngka->avg(), 2) : null;

                return [
                    'siswa_id'    => $siswa->id,
                    'nama'        => $siswa->nama_lengkap,
                    'nis'         => $siswa->nis,
                    'mapel_nilai' => $mapelNilai,
                    'rata_rata'   => $rataRata,
                    'predikat'    => $rataRata ? NilaiSiswa::getPredikat($rataRata) : null,
                    'peringkat'   => 0, // akan dihitung setelah sort
                ];
            });

            // Hitung peringkat
            $sorted = $leger->sortByDesc('rata_rata')->values();
            $leger  = $sorted->map(function ($row, $idx) {
                $row['peringkat'] = $row['rata_rata'] ? $idx + 1 : '-';
                return $row;
            })->sortBy('nama')->values();
        }

        return Inertia::render('Guru/Nilai/Leger', [
            'kelas'      => $kelas ? [
                'id'      => $kelas->id,
                'nama'    => $kelas->nama,
                'jurusan' => $kelas->jurusan?->nama,
            ] : null,
            'leger'      => $leger,
            'mapelList'  => $kelas ? ($mapelList ?? collect()) : collect(),
            'tahunAktif' => $tahunAktif?->only(['id', 'tahun', 'semester']),
            'semester'   => (int) $semester,
        ]);
    }

    /**
     * Finalisasi nilai kelas (kunci semua nilai)
     */
    public function finalize(Request $request): RedirectResponse
    {
        $request->validate([
            'kelas_id'          => ['required', 'exists:kelas,id'],
            'tahun_akademik_id' => ['required', 'exists:tahun_akademik,id'],
            'semester'          => ['required', 'integer', 'in:1,2'],
        ]);

        $updated = NilaiSiswa::where('kelas_id', $request->kelas_id)
            ->where('tahun_akademik_id', $request->tahun_akademik_id)
            ->where('semester', $request->semester)
            ->where('status', 'draft')
            ->update([
                'status'       => 'final',
                'finalized_by' => auth()->id(),
                'finalized_at' => now(),
            ]);

        return back()->with('success', "{$updated} nilai berhasil difinalisasi.");
    }
}