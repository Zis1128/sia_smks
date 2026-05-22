<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\JadwalPelajaranRequest;
use App\Models\JadwalPelajaran;
use App\Models\Jurusan;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\TahunAkademik;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JadwalPelajaranController extends Controller
{
    private array $hariOrder = [
        'Senin' => 1, 'Selasa' => 2, 'Rabu' => 3,
        'Kamis' => 4, 'Jumat' => 5, 'Sabtu' => 6,
    ];

    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $tahunId    = $request->tahun_akademik_id ?? $tahunAktif?->id;
        $kelasId    = $request->kelas_id;

        $jadwal = [];
        if ($kelasId && $tahunId) {
            $raw = JadwalPelajaran::with(['mataPelajaran', 'guru', 'kelas.jurusan'])
                ->where('kelas_id', $kelasId)
                ->where('tahun_akademik_id', $tahunId)
                ->get()
                ->map(fn($j) => [
                    'id'              => $j->id,
                    'hari'            => $j->hari,
                    'jam_mulai'       => substr($j->jam_mulai, 0, 5),
                    'jam_selesai'     => substr($j->jam_selesai, 0, 5),
                    'ruang'           => $j->ruang,
                    'mata_pelajaran'  => ['id' => $j->mataPelajaran->id, 'nama' => $j->mataPelajaran->nama, 'kode' => $j->mataPelajaran->kode],
                    'guru'            => ['id' => $j->guru->id, 'name' => $j->guru->name],
                ]);

            // Group by hari
            $grouped = [];
            foreach (['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'] as $hari) {
                $grouped[$hari] = $raw->where('hari', $hari)->sortBy('jam_mulai')->values();
            }
            $jadwal = $grouped;
        }

        return Inertia::render('Superadmin/JadwalPelajaran/Index', [
            'jadwal'        => $jadwal,
            'kelas'         => Kelas::with('jurusan')
                                ->where('tahun_akademik_id', $tahunId ?? 0)
                                ->orderBy('tingkat')->orderBy('nama')
                                ->get(['id','nama','tingkat','jurusan_id'])
                                ->map(fn($k) => ['id' => $k->id, 'nama' => $k->nama, 'jurusan' => $k->jurusan?->kode]),
            'mapel'         => MataPelajaran::active()->orderBy('nama')->get(['id','kode','nama','jenis']),
            'guru'          => User::role(['guru','wali_kelas','waka_kurikulum'])->orderBy('name')->get(['id','name']),
            'tahunAkademik' => TahunAkademik::orderByDesc('tahun')->get(['id','tahun','semester']),
            'tahunAktif'    => $tahunAktif?->only(['id','tahun','semester']),
            'filters'       => ['kelas_id' => $kelasId, 'tahun_akademik_id' => $tahunId],
        ]);
    }

    public function store(JadwalPelajaranRequest $request): RedirectResponse
    {
        JadwalPelajaran::create($request->validated());
        return back()->with('success', 'Jadwal berhasil ditambahkan.');
    }

    public function update(JadwalPelajaranRequest $request, JadwalPelajaran $jadwal): RedirectResponse
    {
        $jadwal->update($request->validated());
        return back()->with('success', 'Jadwal berhasil diperbarui.');
    }

    public function destroy(JadwalPelajaran $jadwal): RedirectResponse
    {
        $jadwal->delete();
        return back()->with('success', 'Jadwal berhasil dihapus.');
    }

    public function copyJadwal(Request $request): RedirectResponse
    {
        $request->validate([
            'dari_kelas_id'      => ['required', 'exists:kelas,id'],
            'ke_kelas_id'        => ['required', 'exists:kelas,id', 'different:dari_kelas_id'],
            'tahun_akademik_id'  => ['required', 'exists:tahun_akademik,id'],
        ]);

        $sumber = JadwalPelajaran::where('kelas_id', $request->dari_kelas_id)
            ->where('tahun_akademik_id', $request->tahun_akademik_id)
            ->get();

        if ($sumber->isEmpty()) {
            return back()->with('error', 'Jadwal sumber kosong.');
        }

        $copied = 0;
        foreach ($sumber as $j) {
            $exists = JadwalPelajaran::where('kelas_id', $request->ke_kelas_id)
                ->where('hari', $j->hari)
                ->where('jam_mulai', $j->jam_mulai)
                ->where('tahun_akademik_id', $request->tahun_akademik_id)
                ->exists();

            if (!$exists) {
                JadwalPelajaran::create([
                    'kelas_id'          => $request->ke_kelas_id,
                    'mata_pelajaran_id' => $j->mata_pelajaran_id,
                    'guru_id'           => $j->guru_id,
                    'tahun_akademik_id' => $j->tahun_akademik_id,
                    'hari'              => $j->hari,
                    'jam_mulai'         => $j->jam_mulai,
                    'jam_selesai'       => $j->jam_selesai,
                    'ruang'             => $j->ruang,
                ]);
                $copied++;
            }
        }

        return back()->with('success', "{$copied} jadwal berhasil disalin ke kelas tujuan.");
    }
}
