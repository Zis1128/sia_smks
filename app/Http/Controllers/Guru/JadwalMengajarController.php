<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\JadwalPelajaran;
use App\Models\TahunAkademik;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JadwalMengajarController extends Controller
{
    public function index(Request $request): Response
    {
        $user       = auth()->user();
        $tahunAktif = TahunAkademik::getAktif();
        $tahunId    = $request->tahun_akademik_id ?? $tahunAktif?->id;

        $tahunAkademik = TahunAkademik::orderByDesc('tahun')
            ->orderBy('semester')
            ->get(['id', 'tahun', 'semester']);

        $jadwalRaw = JadwalPelajaran::with(['kelas.jurusan', 'mataPelajaran'])
            ->where('guru_id', $user->id)
            ->when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))
            ->orderByRaw("FIELD(hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu')")
            ->orderBy('jam_mulai')
            ->get();

        // Group by hari
        $jadwal = $jadwalRaw->groupBy('hari')->map(fn($items) =>
            $items->map(fn($j) => [
                'id'            => $j->id,
                'hari'          => $j->hari,
                'jam_mulai'     => $j->jam_mulai,
                'jam_selesai'   => $j->jam_selesai,
                'ruang'         => $j->ruang,
                'mata_pelajaran'=> [
                    'id'   => $j->mataPelajaran->id,
                    'nama' => $j->mataPelajaran->nama,
                    'kode' => $j->mataPelajaran->kode,
                ],
                'kelas' => [
                    'id'     => $j->kelas->id,
                    'nama'   => $j->kelas->nama,
                    'jurusan'=> $j->kelas->jurusan?->nama ?? '-',
                ],
            ])->values()
        );

        // Summary
        $totalJam    = $jadwalRaw->sum(fn($j) => $this->hitungJam($j->jam_mulai, $j->jam_selesai));
        $totalKelas  = $jadwalRaw->pluck('kelas_id')->unique()->count();
        $totalMapel  = $jadwalRaw->pluck('mata_pelajaran_id')->unique()->count();

        return Inertia::render('Guru/JadwalMengajar/Index', [
            'jadwal'        => $jadwal,
            'tahunAkademik' => $tahunAkademik,
            'tahunAktifId'  => $tahunAktif?->id,
            'filters'       => ['tahun_akademik_id' => $tahunId],
            'summary' => [
                'total_sesi'  => $jadwalRaw->count(),
                'total_jam'   => $totalJam,
                'total_kelas' => $totalKelas,
                'total_mapel' => $totalMapel,
            ],
        ]);
    }

    private function hitungJam(string $mulai, string $selesai): float
    {
        $m = \Carbon\Carbon::parse($mulai);
        $s = \Carbon\Carbon::parse($selesai);
        return round($m->diffInMinutes($s) / 60, 1);
    }
}
