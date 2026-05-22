<?php

namespace App\Http\Controllers\OrangTua;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\OrangTua;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AbsensiAnakController extends Controller
{
    public function index(Request $request): Response
    {
        $user    = auth()->user();
        $ortu    = OrangTua::where('user_id', $user->id)->with('siswa')->first();
        $siswa   = $ortu?->siswa;

        $bulan = $request->bulan ?? now()->month;
        $tahun = $request->tahun ?? now()->year;

        $absensi = AbsensiSiswa::where('siswa_id', $siswa?->id)
            ->whereMonth('tanggal', $bulan)
            ->whereYear('tanggal', $tahun)
            ->orderBy('tanggal')
            ->get()
            ->map(fn($a) => [
                'id'            => $a->id,
                'tanggal'       => $a->tanggal,
                'tanggal_label' => \Carbon\Carbon::parse($a->tanggal)->translatedFormat('l, d F Y'),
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
        ];

        return Inertia::render('OrangTua/AbsensiAnak/Index', [
            'siswa'   => $siswa ? [
                'nama'  => $siswa->nama_lengkap,
                'nis'   => $siswa->nis,
                'kelas' => $siswa->kelas?->nama,
            ] : null,
            'absensi' => $absensi,
            'rekap'   => $rekap,
            'filters' => ['bulan' => $bulan, 'tahun' => $tahun],
        ]);
    }
}