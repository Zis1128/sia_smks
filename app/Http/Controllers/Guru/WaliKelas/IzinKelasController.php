<?php

namespace App\Http\Controllers\Guru\WaliKelas;

use App\Http\Controllers\Controller;
use App\Models\IzinAbsensi;
use App\Models\Kelas;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IzinKelasController extends Controller
{
    public function index(Request $request): Response
    {
        $user  = auth()->user();
        $kelas = Kelas::where('wali_kelas_id', $user->id)->first();

        $izin = IzinAbsensi::with('siswa')
            ->whereHas('siswa', fn($q) => $q->where('kelas_id', $kelas?->id))
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->latest()
            ->get()
            ->map(fn($i) => [
                'id'        => $i->id,
                'siswa'     => $i->siswa?->nama_lengkap,
                'nis'       => $i->siswa?->nis,
                'tanggal'   => $i->tanggal,
                'jenis'     => $i->jenis,
                'keterangan'=> $i->keterangan,
                'status'    => $i->status,
                'bukti_url' => $i->bukti ? asset('storage/' . $i->bukti) : null,
            ]);

        return Inertia::render('Guru/WaliKelas/IzinKelas', [
            'kelas'   => $kelas ? ['id' => $kelas->id, 'nama' => $kelas->nama] : null,
            'izin'    => $izin,
            'filters' => $request->only(['status']),
        ]);
    }
}