<?php

namespace App\Http\Controllers;

use App\Models\Pengumuman;
use Inertia\Inertia;
use Inertia\Response;

class PengumumanPublicController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();
        $role = $user->getRoleNames()->first();

        // Map role ke sasaran pengumuman
        $sasaran = match($role) {
            'siswa'          => 'siswa',
            'guru','wali_kelas','waka_kurikulum' => 'guru',
            'orang_tua'      => 'orang_tua',
            'bendahara'      => 'bendahara',
            default          => 'semua',
        };

        $pengumuman = Pengumuman::with('dibuatOleh')
            ->published()
            ->forRole($sasaran)
            ->latest('published_at')
            ->get()
            ->map(fn($p) => [
                'id'              => $p->id,
                'judul'           => $p->judul,
                'isi'             => $p->isi,
                'sasaran'         => $p->sasaran,
                'sasaran_label'   => $p->sasaran_label,
                'prioritas'       => $p->prioritas,
                'prioritas_label' => $p->prioritas_label,
                'prioritas_color' => $p->prioritas_color,
                'published_at'    => $p->published_at?->translatedFormat('d M Y, H:i'),
                'expired_at'      => $p->expired_at?->translatedFormat('d M Y'),
                'dibuat_oleh'     => $p->dibuatOleh?->name,
            ]);

        return Inertia::render('Pengumuman/Index', [
            'pengumuman' => $pengumuman,
            'role'       => $role,
        ]);
    }
}