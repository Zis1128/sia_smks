<?php

namespace App\Http\Controllers\OrangTua;

use App\Http\Controllers\Controller;
use App\Models\OrangTua;
use App\Models\Pembayaran;
use Inertia\Inertia;
use Inertia\Response;

class PembayaranController extends Controller
{
    public function index(): Response
    {
        $user  = auth()->user();
        $ortu  = OrangTua::where('user_id', $user->id)->with('siswa')->first();
        $siswa = $ortu?->siswa;

        $pembayaran = Pembayaran::with(['tagihan.jenisPembayaran'])
            ->where('siswa_id', $siswa?->id)
            ->latest('tanggal_bayar')
            ->get()
            ->map(fn($p) => [
                'id'              => $p->id,
                'kode_pembayaran' => $p->kode_pembayaran,
                'tagihan'         => $p->tagihan?->jenisPembayaran?->nama ?? '-',
                'jumlah_format'   => 'Rp ' . number_format($p->jumlah, 0, ',', '.'),
                'metode'          => $p->metode,
                'status'          => $p->status,
                'tanggal_label'   => \Carbon\Carbon::parse($p->tanggal_bayar)->translatedFormat('d F Y'),
            ]);

        return Inertia::render('OrangTua/Pembayaran/Index', [
            'pembayaran' => $pembayaran,
            'siswa'      => $siswa ? [
                'nama'  => $siswa->nama_lengkap,
                'kelas' => $siswa->kelas?->nama,
            ] : null,
        ]);
    }
}