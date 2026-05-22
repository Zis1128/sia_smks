<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\IzinAbsensi;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WaliKelasController extends Controller
{
    public function index(Request $request): Response
    {
        $user       = auth()->user();
        $guru       = $user->guru;
        $tahunAktif = TahunAkademik::getAktif();
        $today      = now()->toDateString();

        // Kelas yang diampu
        $kelas = Kelas::with('jurusan')
        ->where('wali_kelas_id', $user->id)
        ->where('is_active', true)
        ->first();

        if (!$kelas) {
            return Inertia::render('Guru/WaliKelas', [
                'kelas'   => null,
                'error'   => 'Anda belum ditugaskan sebagai wali kelas.',
                'tanggal' => now()->translatedFormat('l, d F Y'),
            ]);
        }

        // Daftar siswa di kelas
        $siswaDiKelas = Siswa::where('kelas_id', $kelas->id)
            ->where('status', 'aktif')
            ->orderBy('nama_lengkap')
            ->get();

        $totalSiswa = $siswaDiKelas->count();

        // Absensi hari ini
        $absensiHariIni = AbsensiSiswa::with('siswa')
            ->where('kelas_id', $kelas->id)
            ->whereDate('tanggal', $today)
            ->get()
            ->keyBy('siswa_id');

        $hadir = $absensiHariIni->where('status', 'hadir')->count();
        $alfa  = $absensiHariIni->where('status', 'alfa')->count();
        $sakit = $absensiHariIni->where('status', 'sakit')->count();
        $izin  = $absensiHariIni->where('status', 'izin')->count();

        // Rekap absensi bulan ini
        $bulanIni = now()->month;
        $tahunIni = now()->year;
        $rekapBulan = AbsensiSiswa::where('kelas_id', $kelas->id)
            ->whereMonth('tanggal', $bulanIni)
            ->whereYear('tanggal', $tahunIni)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        // Siswa dengan absensi hari ini
        $daftarSiswaAbsensi = $siswaDiKelas->map(function ($s) use ($absensiHariIni) {
            $absensi = $absensiHariIni->get($s->id);
            return [
                'id'           => $s->id,
                'nama'         => $s->nama_lengkap,
                'nis'          => $s->nis,
                'no_hp'        => $s->no_hp,
                'status_absensi' => $absensi?->status ?? 'belum',
                'jam_masuk'    => $absensi?->jam_masuk,
                'keterangan'   => $absensi?->keterangan,
            ];
        });

        // Tagihan belum lunas di kelas ini
        $tagihanBelumLunas = Tagihan::with(['siswa', 'jenisPembayaran'])
            ->where('kelas_id', $kelas->id)
            ->whereIn('status', ['belum_lunas', 'sebagian'])
            ->when($tahunAktif, fn($q) => $q->where('tahun_akademik_id', $tahunAktif->id))
            ->orderBy('jatuh_tempo')
            ->get()
            ->map(fn($t) => [
                'nama_siswa'   => $t->siswa?->nama_lengkap,
                'jenis'        => $t->jenisPembayaran?->nama,
                'sisa_format'  => $t->sisa_format,
                'is_overdue'   => $t->is_overdue,
                'jatuh_tempo'  => $t->jatuh_tempo?->translatedFormat('d M Y'),
            ]);

        // Izin menunggu persetujuan
        $izinPending = IzinAbsensi::with('siswa')
            ->whereHas('siswa', fn($q) => $q->where('kelas_id', $kelas->id))
            ->where('status', 'pending')
            ->latest()
            ->get()
            ->map(fn($i) => [
                'id'         => $i->id,
                'nama'       => $i->siswa?->nama_lengkap,
                'jenis'      => $i->jenis_izin,
                'tanggal'    => $i->tanggal_mulai,
                'keterangan' => $i->keterangan,
            ]);

        // Rekap absensi 7 hari terakhir
        $rekap7Hari = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            if ($date->isWeekend()) continue;
            $rekap7Hari[] = [
                'label' => $date->translatedFormat('D d/m'),
                'hadir' => AbsensiSiswa::where('kelas_id', $kelas->id)->whereDate('tanggal', $date)->where('status', 'hadir')->count(),
                'tidak' => AbsensiSiswa::where('kelas_id', $kelas->id)->whereDate('tanggal', $date)->whereIn('status', ['alfa','sakit','izin'])->count(),
            ];
        }

        return Inertia::render('Guru/WaliKelas', [
            'guru' => [
                'nama'    => $guru?->nama_lengkap ?? $user->name,
                'jabatan' => $guru?->jabatan,
            ],
            'kelas' => [
                'id'       => $kelas->id,
                'nama'     => $kelas->nama,
                'tingkat'  => $kelas->tingkat,
                'jurusan'  => $kelas->jurusan?->nama,
                'kode_jurusan' => $kelas->jurusan?->kode,
            ],
            'summary' => [
                'total_siswa'   => $totalSiswa,
                'hadir'         => $hadir,
                'alfa'          => $alfa,
                'sakit'         => $sakit,
                'izin'          => $izin,
                'belum_absensi' => $totalSiswa - $absensiHariIni->count(),
                'pct_hadir'     => $totalSiswa > 0 ? round(($hadir / $totalSiswa) * 100) : 0,
                'rekap_bulan'   => $rekapBulan,
                'tagihan_belum' => $tagihanBelumLunas->count(),
                'izin_pending'  => $izinPending->count(),
            ],
            'siswa'            => $daftarSiswaAbsensi,
            'tagihanBelumLunas'=> $tagihanBelumLunas->take(5),
            'izinPending'      => $izinPending,
            'rekap7Hari'       => $rekap7Hari,
            'tanggal'          => now()->translatedFormat('l, d F Y'),
        ]);
    }

    /**
     * Approve / reject izin dari wali kelas
     */
    public function approveIzin(Request $request, IzinAbsensi $izinAbsensi): \Illuminate\Http\RedirectResponse
    {
        $request->validate([
            'action' => ['required', 'in:approve,reject'],
        ]);

        if ($request->action === 'approve') {
            $izinAbsensi->update(['status' => 'approved', 'approved_by' => auth()->id(), 'approved_at' => now()]);

            // Update absensi sesuai tanggal izin
            $current = Carbon::parse($izinAbsensi->tanggal_mulai);
            $end     = Carbon::parse($izinAbsensi->tanggal_selesai ?? $izinAbsensi->tanggal_mulai);

            while ($current->lte($end)) {
                if (!$current->isWeekend()) {
                    AbsensiSiswa::updateOrCreate(
                        ['siswa_id' => $izinAbsensi->siswa_id, 'tanggal' => $current->toDateString()],
                        ['status' => $izinAbsensi->jenis_izin === 'sakit' ? 'sakit' : 'izin', 'keterangan' => $izinAbsensi->keterangan, 'kelas_id' => auth()->user()->guru->kelas?->id]
                    );
                }
                $current->addDay();
            }

            return back()->with('success', 'Izin disetujui.');
        }

        $izinAbsensi->update(['status' => 'rejected', 'approved_by' => auth()->id()]);
        return back()->with('success', 'Izin ditolak.');
    }
}
