<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AbsensiGuru;
use App\Models\TahunAkademik;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AbsensiSayaController extends Controller
{
    public function index(Request $request): Response
    {
        $user       = auth()->user();
        $tahunAktif = TahunAkademik::getAktif();
        $bulan      = $request->bulan ?? now()->month;
        $tahun      = $request->tahun ?? now()->year;

        $absensi = AbsensiGuru::where('guru_id', $user->id)
            ->whereMonth('tanggal', $bulan)
            ->whereYear('tanggal', $tahun)
            ->orderBy('tanggal')
            ->get()
            ->map(fn($a) => [
                'id'          => $a->id,
                'tanggal'     => $a->tanggal,
                'tanggal_label' => \Carbon\Carbon::parse($a->tanggal)
                    ->translatedFormat('l, d F Y'),
                'jam_masuk'   => $a->jam_masuk,
                'jam_keluar'  => $a->jam_keluar,
                'status'      => $a->status,
                'keterangan'  => $a->keterangan,
            ]);

        // Rekap
        $rekap = [
            'hadir'     => $absensi->where('status', 'hadir')->count(),
            'terlambat' => $absensi->where('status', 'terlambat')->count(),
            'izin'      => $absensi->where('status', 'izin')->count(),
            'sakit'     => $absensi->where('status', 'sakit')->count(),
            'alfa'      => $absensi->where('status', 'alfa')->count(),
            'total'     => $absensi->count(),
        ];

        return Inertia::render('Guru/AbsensiSaya/Index', [
            'absensi' => $absensi,
            'rekap'   => $rekap,
            'filters' => ['bulan' => $bulan, 'tahun' => $tahun],
        ]);
    }
}