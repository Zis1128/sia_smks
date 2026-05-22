<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\NilaiSiswa;
use App\Models\Setting;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ExportLegerController extends Controller
{
    public function exportPdf(Request $request): Response
    {
        $request->validate([
            'kelas_id' => ['required', 'exists:kelas,id'],
            'semester' => ['required', 'integer', 'in:1,2'],
        ]);

        $user       = auth()->user();
        $tahunAktif = TahunAkademik::getAktif();
        $kelasId    = $request->kelas_id;
        $semester   = (int) $request->semester;

        $kelas = Kelas::with(['jurusan', 'waliKelas'])->findOrFail($kelasId);

        // Ambil semua siswa aktif
        $siswaList = Siswa::where('kelas_id', $kelasId)
            ->where('status', 'aktif')
            ->orderBy('nama_lengkap')
            ->get();

        // Ambil semua nilai
        $nilaiAll = NilaiSiswa::with('mataPelajaran')
            ->where('kelas_id', $kelasId)
            ->where('tahun_akademik_id', $tahunAktif?->id)
            ->where('semester', $semester)
            ->get();

        // Daftar mapel unik
        $mapelList = $nilaiAll->pluck('mataPelajaran')
            ->unique('id')
            ->sortBy('nama')
            ->values()
            ->map(fn($m) => ['id' => $m->id, 'nama' => $m->nama, 'kode' => $m->kode])
            ->toArray();

        // Grup nilai per siswa
        $nilaiPerSiswa = $nilaiAll->groupBy('siswa_id');

        $leger = $siswaList->map(function ($siswa) use ($nilaiPerSiswa, $mapelList) {
            $nilaiSiswa  = $nilaiPerSiswa->get($siswa->id, collect());
            $nilaiByMapel = $nilaiSiswa->keyBy('mata_pelajaran_id');

            $mapelNilai = collect($mapelList)->map(fn($mapel) => [
                'mata_pelajaran_id' => $mapel['id'],
                'nilai_akhir'       => $nilaiByMapel->get($mapel['id'])?->nilai_akhir,
                'predikat'          => $nilaiByMapel->get($mapel['id'])?->predikat,
            ])->toArray();

            $nilaiAngka = collect($mapelNilai)->pluck('nilai_akhir')->filter()->values();
            $rataRata   = $nilaiAngka->count() > 0 ? round($nilaiAngka->avg(), 2) : null;

            return [
                'siswa_id'    => $siswa->id,
                'nama'        => $siswa->nama_lengkap,
                'nis'         => $siswa->nis,
                'mapel_nilai' => $mapelNilai,
                'rata_rata'   => $rataRata,
                'predikat'    => $rataRata ? NilaiSiswa::getPredikat($rataRata) : null,
                'peringkat'   => 0,
            ];
        });

        // Hitung peringkat
        $sorted = $leger->sortByDesc('rata_rata')->values();
        $leger  = $sorted->map(function ($row, $idx) {
            $row['peringkat'] = $row['rata_rata'] ? $idx + 1 : '-';
            return $row;
        })->sortBy('nama')->values()->toArray();

        // Info wali kelas
        $waliKelasUser = $kelas->waliKelas;
        $waliKelasGuru = $waliKelasUser
            ? Guru::where('user_id', $waliKelasUser->id)->first()
            : null;

        // Settings sekolah
        $sekolah      = Setting::get('school_name',    'SMKS Islam YPI 2 Way Jepara');
        $kepala       = Setting::get('kepala_sekolah', '');
        $nipKepala    = Setting::get('nip_kepala',     '');
        $kota         = Setting::get('school_city',    'Way Jepara');

        $pdf = Pdf::loadView('pdf.leger_nilai', [
            'sekolah'       => $sekolah,
            'kelas'         => $kelas->nama,
            'jurusan'       => $kelas->jurusan?->nama,
            'semester'      => $semester,
            'tahun'         => $tahunAktif?->tahun ?? '-',
            'waliKelas'     => $waliKelasUser?->name ?? '-',
            'nipWali'       => $waliKelasGuru?->nip ?? '',
            'kepalaSekolah' => $kepala,
            'nipKepala'     => $nipKepala,
            'kota'          => $kota,
            'tanggalCetak'  => now()->translatedFormat('d F Y'),
            'mapelList'     => $mapelList,
            'leger'         => $leger,
        ])
        ->setPaper('a4', count($mapelList) > 8 ? 'landscape' : 'portrait')
        ->setOption('defaultFont', 'Arial')
        ->setOption('isHtml5ParserEnabled', true)
        ->setOption('isRemoteEnabled', false);

        // ✅ Sesudah — ganti "/" dengan "-"
        $tahunStr = str_replace('/', '-', $tahunAktif?->tahun ?? date('Y'));
        $kelasStr = preg_replace('/[^A-Za-z0-9_\-]/', '_', $kelas->nama);

        $filename = "Leger_Nilai_{$kelasStr}_Sem{$semester}_{$tahunStr}.pdf";

        return $pdf->download($filename);
    }
}