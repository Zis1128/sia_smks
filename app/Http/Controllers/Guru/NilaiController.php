<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\JadwalPelajaran;
use App\Models\Kelas;
use App\Models\NilaiSiswa;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NilaiController extends Controller
{
    public function index(): Response
    {
        $user       = auth()->user();
        $tahunAktif = TahunAkademik::getAktif();

        $jadwal = JadwalPelajaran::with(['kelas.jurusan', 'mataPelajaran'])
            ->where('guru_id', $user->id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->get()
            ->groupBy(fn($j) => $j->kelas_id . '-' . $j->mata_pelajaran_id)
            ->map(fn($items) => $items->first())
            ->values()
            ->map(fn($j) => [
                'kelas_id'          => $j->kelas_id,
                'kelas_nama'        => $j->kelas?->nama,
                'jurusan'           => $j->kelas?->jurusan?->nama,
                'mata_pelajaran_id' => $j->mata_pelajaran_id,
                'mapel_nama'        => $j->mataPelajaran?->nama,
                'mapel_kode'        => $j->mataPelajaran?->kode,
                'total_siswa'       => Siswa::where('kelas_id', $j->kelas_id)->where('status', 'aktif')->count(),
                'sudah_input'       => NilaiSiswa::where('kelas_id', $j->kelas_id)
                    ->where('mata_pelajaran_id', $j->mata_pelajaran_id)
                    ->where('tahun_akademik_id', $tahunAktif?->id)
                    ->where('semester', $tahunAktif?->semester ?? 1)
                    ->count(),
            ]);

        return Inertia::render('Guru/Nilai/Index', [
            'jadwal'     => $jadwal,
            'tahunAktif' => $tahunAktif?->only(['id', 'tahun', 'semester']),
        ]);
    }

    public function inputNilai(Request $request): Response
    {
        $request->validate([
            'kelas_id'          => ['required', 'exists:kelas,id'],
            'mata_pelajaran_id' => ['required', 'exists:mata_pelajaran,id'],
        ]);

        $tahunAktif = TahunAkademik::getAktif();
        $kelasId    = $request->kelas_id;
        $mapelId    = $request->mata_pelajaran_id;
        $semester   = $tahunAktif?->semester ?? 1;

        $kelas = Kelas::with('jurusan')->findOrFail($kelasId);
        $mapel = \App\Models\MataPelajaran::findOrFail($mapelId);

        $siswaList = Siswa::where('kelas_id', $kelasId)
            ->where('status', 'aktif')
            ->orderBy('nama_lengkap')
            ->get();

        $nilaiExisting = NilaiSiswa::where('kelas_id', $kelasId)
            ->where('mata_pelajaran_id', $mapelId)
            ->where('tahun_akademik_id', $tahunAktif?->id)
            ->where('semester', $semester)
            ->get()
            ->keyBy('siswa_id');

        $data = $siswaList->map(fn($siswa) => [
            'siswa_id'        => $siswa->id,
            'nama'            => $siswa->nama_lengkap,
            'nis'             => $siswa->nis,
            'nilai_id'        => $nilaiExisting->get($siswa->id)?->id,
            'nilai_harian'    => $nilaiExisting->get($siswa->id)?->nilai_harian ?? [],
            'nilai_tugas'     => $nilaiExisting->get($siswa->id)?->nilai_tugas ?? [],
            'nilai_praktik'   => $nilaiExisting->get($siswa->id)?->nilai_praktik ?? [],
            'rata_formatif'   => $nilaiExisting->get($siswa->id)?->rata_formatif,
            'nilai_sikap'     => $nilaiExisting->get($siswa->id)?->nilai_sikap,
            'predikat_sikap'  => $nilaiExisting->get($siswa->id)?->predikat_sikap,
            'deskripsi_sikap' => $nilaiExisting->get($siswa->id)?->deskripsi_sikap,
            'sts'             => $nilaiExisting->get($siswa->id)?->sts,
            'sas'             => $nilaiExisting->get($siswa->id)?->sas,
            'nilai_akhir'     => $nilaiExisting->get($siswa->id)?->nilai_akhir,
            'predikat'        => $nilaiExisting->get($siswa->id)?->predikat,
            'catatan'         => $nilaiExisting->get($siswa->id)?->catatan,
            'status'          => $nilaiExisting->get($siswa->id)?->status ?? 'draft',
        ]);

        return Inertia::render('Guru/Nilai/InputNilai', [
            'kelas'      => ['id' => $kelas->id, 'nama' => $kelas->nama, 'jurusan' => $kelas->jurusan?->nama],
            'mapel'      => ['id' => $mapel->id, 'nama' => $mapel->nama, 'kode' => $mapel->kode],
            'siswaList'  => $data,
            'tahunAktif' => $tahunAktif?->only(['id', 'tahun', 'semester']),
            'semester'   => $semester,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'siswa_id'          => ['required', 'exists:siswa,id'],
            'mata_pelajaran_id' => ['required', 'exists:mata_pelajaran,id'],
            'kelas_id'          => ['required', 'exists:kelas,id'],
            'nilai_harian'      => ['nullable', 'array'],
            'nilai_harian.*'    => ['nullable', 'numeric', 'min:0', 'max:100'],
            'nilai_tugas'       => ['nullable', 'array'],
            'nilai_tugas.*'     => ['nullable', 'numeric', 'min:0', 'max:100'],
            'nilai_praktik'     => ['nullable', 'array'],
            'nilai_praktik.*'   => ['nullable', 'numeric', 'min:0', 'max:100'],
            'nilai_sikap'       => ['nullable', 'numeric', 'min:0', 'max:100'],
            'deskripsi_sikap'   => ['nullable', 'string', 'max:255'],
            'sts'               => ['nullable', 'numeric', 'min:0', 'max:100'],
            'sas'               => ['nullable', 'numeric', 'min:0', 'max:100'],
            'catatan'           => ['nullable', 'string', 'max:255'],
        ]);

        $tahunAktif = TahunAkademik::getAktif();
        $semester   = $tahunAktif?->semester ?? 1;

        // ✅ Cek status final
        $existing = NilaiSiswa::where('siswa_id', $request->siswa_id)
            ->where('mata_pelajaran_id', $request->mata_pelajaran_id)
            ->where('tahun_akademik_id', $tahunAktif?->id)
            ->where('semester', $semester)
            ->first();

        if ($existing?->status === 'final') {
            return back()->with('error', 'Nilai sudah difinalisasi oleh Wali Kelas, tidak dapat diubah.');
        }

        $nilai = NilaiSiswa::updateOrCreate(
            [
                'siswa_id'          => $request->siswa_id,
                'mata_pelajaran_id' => $request->mata_pelajaran_id,
                'tahun_akademik_id' => $tahunAktif?->id,
                'semester'          => $semester,
            ],
            [
                'kelas_id'        => $request->kelas_id,
                'nilai_harian'    => array_values(array_filter($request->nilai_harian ?? [], fn($v) => $v !== null && $v !== '')),
                'nilai_tugas'     => array_values(array_filter($request->nilai_tugas ?? [], fn($v) => $v !== null && $v !== '')),
                'nilai_praktik'   => array_values(array_filter($request->nilai_praktik ?? [], fn($v) => $v !== null && $v !== '')),
                'nilai_sikap'     => $request->nilai_sikap,
                'deskripsi_sikap' => $request->deskripsi_sikap,
                'sts'             => $request->sts,
                'sas'             => $request->sas,
                'catatan'         => $request->catatan,
                'inputted_by'     => auth()->id(),
                'status'          => 'draft',
            ]
        );

        $nilai->recalculate();

        return back()->with('success', 'Nilai berhasil disimpan.');
    }

    public function storeBulk(Request $request): RedirectResponse
    {
        $request->validate([
            'kelas_id'          => ['required', 'exists:kelas,id'],
            'mata_pelajaran_id' => ['required', 'exists:mata_pelajaran,id'],
            'data'              => ['required', 'array'],
        ]);

        $tahunAktif = TahunAkademik::getAktif();
        $semester   = $tahunAktif?->semester ?? 1;
        $saved      = 0;
        $skipped    = 0;

        foreach ($request->data as $row) {
            if (empty($row['siswa_id'])) continue;

            // ✅ Skip nilai yang sudah final
            $existing = NilaiSiswa::where('siswa_id', $row['siswa_id'])
                ->where('mata_pelajaran_id', $request->mata_pelajaran_id)
                ->where('tahun_akademik_id', $tahunAktif?->id)
                ->where('semester', $semester)
                ->first();

            if ($existing?->status === 'final') {
                $skipped++;
                continue;
            }

            $nilai = NilaiSiswa::updateOrCreate(
                [
                    'siswa_id'          => $row['siswa_id'],
                    'mata_pelajaran_id' => $request->mata_pelajaran_id,
                    'tahun_akademik_id' => $tahunAktif?->id,
                    'semester'          => $semester,
                ],
                [
                    'kelas_id'        => $request->kelas_id,
                    'nilai_harian'    => array_values(array_filter($row['nilai_harian'] ?? [], fn($v) => $v !== null && $v !== '')),
                    'nilai_tugas'     => array_values(array_filter($row['nilai_tugas'] ?? [], fn($v) => $v !== null && $v !== '')),
                    'nilai_praktik'   => array_values(array_filter($row['nilai_praktik'] ?? [], fn($v) => $v !== null && $v !== '')),
                    'nilai_sikap'     => $row['nilai_sikap'] ?? null,
                    'deskripsi_sikap' => $row['deskripsi_sikap'] ?? null,
                    'sts'             => $row['sts'] ?? null,
                    'sas'             => $row['sas'] ?? null,
                    'catatan'         => $row['catatan'] ?? null,
                    'inputted_by'     => auth()->id(),
                    'status'          => 'draft',
                ]
            );

            $nilai->recalculate();
            $saved++;
        }

        $msg = "{$saved} nilai berhasil disimpan.";
        if ($skipped > 0) $msg .= " {$skipped} dilewati (sudah final).";

        return back()->with('success', $msg);
    }
}