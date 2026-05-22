<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\JadwalPelajaran;
use App\Models\TahunAkademik;
use Inertia\Inertia;
use Inertia\Response;

class JadwalController extends Controller
{
    public function index(): Response
    {
        $user       = auth()->user();
        $siswa      = $user->siswa;
        $tahunAktif = TahunAkademik::getAktif();

        $jadwal = JadwalPelajaran::with(['mataPelajaran', 'guru'])
            ->where('kelas_id', $siswa?->kelas_id)
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->orderByRaw("FIELD(hari,'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu')")
            ->orderBy('jam_mulai')
            ->get()
            ->groupBy('hari')
            ->map(fn($items) => $items->map(fn($j) => [
                'id'             => $j->id,
                'hari'           => $j->hari,
                'jam_mulai'      => $j->jam_mulai,
                'jam_selesai'    => $j->jam_selesai,
                'ruang'          => $j->ruang,
                'mata_pelajaran' => $j->mataPelajaran?->nama,
                'kode'           => $j->mataPelajaran?->kode,
                'guru'           => $j->guru?->name,
            ])->values());

        return Inertia::render('Siswa/Jadwal/Index', [
            'jadwal' => $jadwal,
            'kelas'  => $siswa?->kelas?->nama,
        ]);
    }
}