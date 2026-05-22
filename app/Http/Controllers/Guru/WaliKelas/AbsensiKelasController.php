<?php

namespace App\Http\Controllers\Guru\WaliKelas;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AbsensiKelasController extends Controller
{
    public function index(Request $request): Response
    {
        $user  = auth()->user();
        $kelas = Kelas::where('wali_kelas_id', $user->id)->first();

        if (!$kelas) {
            return Inertia::render('Guru/WaliKelas/AbsensiKelas', [
                'kelas'   => null,
                'absensi' => [],
                'rekap'   => [],
                'filters' => [],
            ]);
        }

        $bulan = $request->bulan ?? now()->month;
        $tahun = $request->tahun ?? now()->year;

        $absensi = AbsensiSiswa::with('siswa')
            ->where('kelas_id', $kelas->id)
            ->whereMonth('tanggal', $bulan)
            ->whereYear('tanggal', $tahun)
            ->orderBy('tanggal')
            ->get()
            ->map(fn($a) => [
                'id'            => $a->id,
                'tanggal'       => $a->tanggal,
                'tanggal_label' => \Carbon\Carbon::parse($a->tanggal)->translatedFormat('l, d F Y'),
                'siswa'         => $a->siswa?->nama_lengkap,
                'nis'           => $a->siswa?->nis,
                'jam_masuk'     => $a->jam_masuk,
                'jam_keluar'    => $a->jam_keluar,
                'status'        => $a->status,
                'keterangan'    => $a->keterangan,
            ]);

        $rekap = [
            'hadir'     => $absensi->where('status', 'hadir')->count(),
            'terlambat' => $absensi->where('status', 'terlambat')->count(),
            'izin'      => $absensi->where('status', 'izin')->count(),
            'sakit'     => $absensi->where('status', 'sakit')->count(),
            'alfa'      => $absensi->where('status', 'alfa')->count(),
            'total'     => $absensi->count(),
        ];

        $totalSiswa = Siswa::where('kelas_id', $kelas->id)->where('status', 'aktif')->count();

        return Inertia::render('Guru/WaliKelas/AbsensiKelas', [
            'kelas'      => ['id' => $kelas->id, 'nama' => $kelas->nama],
            'absensi'    => $absensi,
            'rekap'      => $rekap,
            'totalSiswa' => $totalSiswa,
            'filters'    => ['bulan' => $bulan, 'tahun' => $tahun],
        ]);
    }
}