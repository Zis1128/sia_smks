<?php

namespace App\Http\Controllers\OrangTua;

use App\Http\Controllers\Controller;
use App\Models\NilaiSiswa;
use App\Models\OrangTua;
use App\Models\TahunAkademik;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NilaiController extends Controller
{
    public function index(Request $request): Response
    {
        $user  = auth()->user();
        $ortu  = OrangTua::where('user_id', $user->id)->with('siswa.kelas.jurusan')->first();
        $siswa = $ortu?->siswa;

        $tahunAktif = TahunAkademik::getAktif();
        $semester   = $request->semester ?? $tahunAktif?->semester ?? 1;

        $nilaiList = [];

        if ($siswa) {
            $nilaiList = NilaiSiswa::with('mataPelajaran')
                ->where('siswa_id', $siswa->id)
                ->where('tahun_akademik_id', $tahunAktif?->id)
                ->where('semester', $semester)
                ->orderBy('rata_formatif', 'desc')
                ->get()
                ->map(fn($n) => [
                    'id'              => $n->id,
                    'mapel'           => $n->mataPelajaran?->nama,
                    'kode'            => $n->mataPelajaran?->kode,
                    'rata_formatif'   => $n->rata_formatif,
                    'nilai_sikap'     => $n->nilai_sikap,
                    'predikat_sikap'  => $n->predikat_sikap,
                    'deskripsi_sikap' => $n->deskripsi_sikap,
                    'sts'             => $n->sts,
                    'sas'             => $n->sas,
                    'nilai_akhir'     => $n->nilai_akhir,
                    'predikat'        => $n->predikat,
                    'catatan'         => $n->catatan,
                    'status'          => $n->status,
                ]);
        }

        // Hitung rekap
        $nilaiAngka  = collect($nilaiList)->pluck('nilai_akhir')->filter();
        $rataRata    = $nilaiAngka->count() > 0 ? round($nilaiAngka->avg(), 2) : null;
        $nilaiTertinggi = $nilaiAngka->max();
        $nilaiTerendah  = $nilaiAngka->min();

        return Inertia::render('OrangTua/Nilai/Index', [
            'siswa' => $siswa ? [
                'nama'    => $siswa->nama_lengkap,
                'nis'     => $siswa->nis,
                'kelas'   => $siswa->kelas?->nama,
                'jurusan' => $siswa->kelas?->jurusan?->nama,
            ] : null,
            'nilaiList'      => $nilaiList,
            'rekap' => [
                'rata_rata'       => $rataRata,
                'nilai_tertinggi' => $nilaiTertinggi,
                'nilai_terendah'  => $nilaiTerendah,
                'total_mapel'     => count($nilaiList),
                'predikat'        => $rataRata ? \App\Models\NilaiSiswa::getPredikat($rataRata) : null,
            ],
            'tahunAktif' => $tahunAktif?->only(['id', 'tahun', 'semester']),
            'semester'   => (int) $semester,
        ]);
    }
}