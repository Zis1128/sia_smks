<?php

namespace App\Http\Controllers\OrangTua;

use App\Http\Controllers\Controller;
use App\Models\OrangTua;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TagihanController extends Controller
{
    public function index(Request $request): Response
    {
        $user       = auth()->user();
        $orangTua   = OrangTua::with('siswa.kelas.jurusan')->where('user_id', $user->id)->first();
        $tahunAktif = TahunAkademik::getAktif();

        if (!$orangTua || !$orangTua->siswa) {
    return Inertia::render('OrangTua/Tagihan/Index', [
        'error'         => 'Data anak tidak ditemukan. Hubungi admin sekolah.',
        'orangTua'      => ['nama' => $user->name, 'hubungan' => 'Orang Tua'],
        'siswa'         => ['nama' => '-', 'nis' => '-', 'kelas' => null, 'jurusan' => null],
        'tagihan'       => [],
        'tagihanMendesak' => [],
        'byKategori'    => [],
        'summary'       => ['total_tagihan'=>0,'total_bayar'=>0,'total_sisa'=>0,'jumlah_lunas'=>0,'jumlah_belum'=>0,'jumlah_overdue'=>0,'total_count'=>0,'pct_lunas'=>0],
        'tahunAktif'    => $tahunAktif?->only(['id','tahun','semester']),
        'tahunAkademik' => TahunAkademik::orderByDesc('tahun')->get(['id','tahun','semester']),
        'filters'       => ['tahun_akademik_id' => $tahunAktif?->id],
    ]);

        }

        $siswa   = $orangTua->siswa;
        $tahunId = $request->tahun_akademik_id ?? $tahunAktif?->id;

        $semuaTagihan = Tagihan::with('jenisPembayaran')
            ->where('siswa_id', $siswa->id)
            ->when($tahunId, fn($q) => $q->where('tahun_akademik_id', $tahunId))
            ->orderBy('jatuh_tempo')
            ->get()
            ->map(fn($t) => [
                'id'                  => $t->id,
                'kode_tagihan'        => $t->kode_tagihan,
                'jenis'               => $t->jenisPembayaran?->nama,
                'kategori'            => $t->jenisPembayaran?->kategori,
                'kategori_label'      => $t->jenisPembayaran?->kategori_label,
                'bulan'               => $t->bulan,
                'nama_bulan'          => $t->nama_bulan,
                'tahun'               => $t->tahun,
                'jumlah'              => (float) $t->jumlah,
                'jumlah_format'       => $t->jumlah_format,
                'jumlah_bayar'        => (float) $t->jumlah_bayar,
                'jumlah_bayar_format' => $t->jumlah_bayar_format,
                'sisa'                => (float) $t->sisa,
                'sisa_format'         => $t->sisa_format,
                'diskon'              => (float) $t->diskon,
                'status'              => $t->status,
                'status_label'        => $t->status_label,
                'status_color'        => $t->status_color,
                'jatuh_tempo'         => $t->jatuh_tempo?->format('Y-m-d'),
                'jatuh_tempo_label'   => $t->jatuh_tempo?->translatedFormat('d M Y'),
                'is_overdue'          => $t->is_overdue,
            ]);

        // Summary
        $totalTagihan = $semuaTagihan->sum('jumlah');
        $totalBayar   = $semuaTagihan->sum('jumlah_bayar');
        $totalSisa    = $semuaTagihan->sum('sisa');
        $jumlahLunas  = $semuaTagihan->where('status', 'lunas')->count();
        $jumlahBelum  = $semuaTagihan->where('status', 'belum_lunas')->count();
        $overdue      = $semuaTagihan->where('is_overdue', true)->count();

        // Tagihan mendesak
        $tagihanMendesak = $semuaTagihan
            ->whereIn('status', ['belum_lunas', 'sebagian'])
            ->filter(fn($t) => $t['jatuh_tempo'] !== null)
            ->sortBy('jatuh_tempo')
            ->take(3)->values();

        // By kategori
        $byKategori = $semuaTagihan->groupBy('kategori')->map(fn($items) => [
            'total' => $items->sum('jumlah'),
            'bayar' => $items->sum('jumlah_bayar'),
            'sisa'  => $items->sum('sisa'),
            'count' => $items->count(),
            'lunas' => $items->where('status', 'lunas')->count(),
        ]);

        return Inertia::render('OrangTua/Tagihan/Index', [
            'orangTua' => [
                'nama'     => $orangTua->nama ?? $user->name,
                'hubungan' => $orangTua->hubungan ?? 'Orang Tua',
            ],
            'siswa' => [
                'nama'    => $siswa->nama_lengkap,
                'nis'     => $siswa->nis,
                'kelas'   => $siswa->kelas?->nama,
                'jurusan' => $siswa->kelas?->jurusan?->nama,
            ],
            'tagihan'         => $semuaTagihan,
            'tagihanMendesak' => $tagihanMendesak,
            'byKategori'      => $byKategori,
            'summary' => [
                'total_tagihan'  => $totalTagihan,
                'total_bayar'    => $totalBayar,
                'total_sisa'     => $totalSisa,
                'jumlah_lunas'   => $jumlahLunas,
                'jumlah_belum'   => $jumlahBelum,
                'jumlah_overdue' => $overdue,
                'total_count'    => $semuaTagihan->count(),
                'pct_lunas'      => $semuaTagihan->count() > 0
                    ? round(($jumlahLunas / $semuaTagihan->count()) * 100) : 0,
            ],
            'tahunAktif'    => $tahunAktif?->only(['id','tahun','semester']),
            'tahunAkademik' => TahunAkademik::orderByDesc('tahun')->get(['id','tahun','semester']),
            'filters'       => ['tahun_akademik_id' => $tahunId],
        ]);
    }
}
