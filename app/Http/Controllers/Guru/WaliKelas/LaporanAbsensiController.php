<?php

namespace App\Http\Controllers\Guru\WaliKelas;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\Kelas;
use App\Models\Siswa;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LaporanAbsensiController extends Controller
{
    public function index(Request $request): Response
    {
        $user  = auth()->user();
        $kelas = Kelas::where('wali_kelas_id', $user->id)->first();

        $bulan = $request->bulan ?? now()->month;
        $tahun = $request->tahun ?? now()->year;

        $siswaList = Siswa::where('kelas_id', $kelas?->id)
            ->where('status', 'aktif')
            ->get()
            ->map(function($s) use ($bulan, $tahun) {
                $absensi = AbsensiSiswa::where('siswa_id', $s->id)
                    ->whereMonth('tanggal', $bulan)
                    ->whereYear('tanggal', $tahun)
                    ->get();

                $total = $absensi->count();
                return [
                    'id'          => $s->id,
                    'nama'        => $s->nama_lengkap,
                    'nis'         => $s->nis,
                    'hadir'       => $absensi->where('status', 'hadir')->count(),
                    'terlambat'   => $absensi->where('status', 'terlambat')->count(),
                    'izin'        => $absensi->where('status', 'izin')->count(),
                    'sakit'       => $absensi->where('status', 'sakit')->count(),
                    'alfa'        => $absensi->where('status', 'alfa')->count(),
                    'total'       => $total,
                    'pct_hadir'   => $total > 0
                        ? round((($absensi->whereIn('status', ['hadir','terlambat'])->count()) / $total) * 100)
                        : 0,
                ];
            });

        return Inertia::render('Guru/WaliKelas/LaporanAbsensi', [
            'kelas'     => $kelas ? ['id' => $kelas->id, 'nama' => $kelas->nama] : null,
            'siswaList' => $siswaList,
            'filters'   => ['bulan' => $bulan, 'tahun' => $tahun],
        ]);
    }
}