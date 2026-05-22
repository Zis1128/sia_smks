<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\IzinAbsensi;
use App\Models\TahunAkademik;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AbsensiController extends Controller
{
    public function index(Request $request): Response
    {
        $user       = auth()->user();
        $siswa      = $user->siswa;
        $tahunAktif = TahunAkademik::getAktif();

        if (!$siswa) {
            return Inertia::render('Siswa/Absensi/Index', [
                'error' => 'Data siswa tidak ditemukan.',
            ]);
        }

        $bulan = (int) ($request->bulan ?? now()->month);
        $tahun = (int) ($request->tahun ?? now()->year);

        // Rekap bulan ini
        $absensiList = AbsensiSiswa::where('siswa_id', $siswa->id)
            ->whereMonth('tanggal', $bulan)
            ->whereYear('tanggal', $tahun)
            ->orderBy('tanggal')
            ->get()
            ->map(fn($a) => [
                'id'          => $a->id,
                'tanggal'     => $a->tanggal->format('Y-m-d'),
                'tanggal_label' => $a->tanggal->translatedFormat('D, d M Y'),
                'hari'        => $a->tanggal->translatedFormat('l'),
                'jam_masuk'   => $a->jam_masuk  ? substr($a->jam_masuk, 0, 5)  : null,
                'jam_keluar'  => $a->jam_keluar ? substr($a->jam_keluar, 0, 5) : null,
                'status'      => $a->status,
                'status_label'=> $a->status_label,
                'status_color'=> $a->status_color,
                'keterangan'  => $a->keterangan,
            ]);

        // Summary bulan ini
        $summary = [
            'hadir'     => $absensiList->where('status', 'hadir')->count(),
            'terlambat' => $absensiList->where('status', 'terlambat')->count(),
            'izin'      => $absensiList->where('status', 'izin')->count(),
            'sakit'     => $absensiList->where('status', 'sakit')->count(),
            'alfa'      => $absensiList->where('status', 'alfa')->count(),
            'total'     => $absensiList->count(),
        ];

        // Absensi hari ini
        $hariIni = AbsensiSiswa::where('siswa_id', $siswa->id)
            ->whereDate('tanggal', today())
            ->first();

        // Riwayat izin
        $riwayatIzin = IzinAbsensi::where('siswa_id', $siswa->id)
            ->latest()
            ->take(5)
            ->get()
            ->map(fn($i) => [
                'id'              => $i->id,
                'jenis'           => $i->jenis,
                'tanggal_mulai'   => $i->tanggal_mulai->format('Y-m-d'),
                'tanggal_selesai' => $i->tanggal_selesai->format('Y-m-d'),
                'tanggal_mulai_label'   => $i->tanggal_mulai->translatedFormat('d M Y'),
                'tanggal_selesai_label' => $i->tanggal_selesai->translatedFormat('d M Y'),
                'keterangan'      => $i->keterangan,
                'status'          => $i->status,
                'status_color'    => $i->status_color,
                'durasi'          => $i->durasi,
            ]);

        // Statistik kehadiran total tahun ini
        $totalTahunIni = AbsensiSiswa::where('siswa_id', $siswa->id)
            ->whereYear('tanggal', $tahun)
            ->where('tahun_akademik_id', $tahunAktif?->id)
            ->get();

        $statsTotal = [
            'hadir'       => $totalTahunIni->whereIn('status', ['hadir', 'terlambat'])->count(),
            'tidak_hadir' => $totalTahunIni->whereIn('status', ['izin', 'sakit', 'alfa'])->count(),
            'total'       => $totalTahunIni->count(),
        ];

        $pctKehadiran = $statsTotal['total'] > 0
            ? round(($statsTotal['hadir'] / $statsTotal['total']) * 100, 1)
            : 0;

        // Kalender data untuk bulan ini
        $kalender = $this->buildKalender($bulan, $tahun, $absensiList->toArray());

        return Inertia::render('Siswa/Absensi/Index', [
            'siswa'         => [
                'nama'    => $siswa->nama_lengkap,
                'nis'     => $siswa->nis,
                'kelas'   => $siswa->kelas?->nama,
                'jurusan' => $siswa->jurusan?->nama,
            ],
            'hariIni'       => $hariIni ? [
                'status'      => $hariIni->status,
                'status_label'=> $hariIni->status_label,
                'status_color'=> $hariIni->status_color,
                'jam_masuk'   => $hariIni->jam_masuk  ? substr($hariIni->jam_masuk, 0, 5)  : null,
                'jam_keluar'  => $hariIni->jam_keluar ? substr($hariIni->jam_keluar, 0, 5) : null,
            ] : null,
            'absensiList'   => $absensiList,
            'summary'       => $summary,
            'statsTotal'    => array_merge($statsTotal, ['pct' => $pctKehadiran]),
            'kalender'      => $kalender,
            'riwayatIzin'   => $riwayatIzin,
            'filters'       => ['bulan' => $bulan, 'tahun' => $tahun],
            'tahunAktif'    => $tahunAktif?->only(['id', 'tahun', 'semester']),
        ]);
    }

    private function buildKalender(int $bulan, int $tahun, array $absensiList): array
    {
        $firstDay = \Carbon\Carbon::create($tahun, $bulan, 1);
        $lastDay  = $firstDay->copy()->endOfMonth();

        // Index absensi by tanggal
        $absensiByDate = collect($absensiList)->keyBy('tanggal');

        $kalender = [];
        $current  = $firstDay->copy()->startOfWeek(\Carbon\Carbon::MONDAY);

        while ($current->lte($lastDay->copy()->endOfWeek(\Carbon\Carbon::SUNDAY))) {
            $dateStr = $current->format('Y-m-d');
            $absen   = $absensiByDate->get($dateStr);

            $kalender[] = [
                'tanggal'       => $dateStr,
                'hari'          => (int) $current->format('j'),
                'bulan_ini'     => $current->month === $bulan,
                'is_today'      => $current->isToday(),
                'is_weekend'    => $current->isWeekend(),
                'status'        => $absen['status'] ?? null,
                'status_color'  => $absen['status_color'] ?? null,
                'jam_masuk'     => $absen['jam_masuk'] ?? null,
            ];

            $current->addDay();
        }

        return $kalender;
    }
}
