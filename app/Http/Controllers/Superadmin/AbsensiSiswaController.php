<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\AbsensiSiswa;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AbsensiSiswaController extends Controller
{
    public function index(Request $request): Response
    {
        $user = auth()->user();
        $baseUrl = $user->hasRole('waka_kurikulum')
        ? '/waka/absensi/siswa'
        : '/superadmin/absensi-siswa';
        $tahunAktif = TahunAkademik::getAktif();
        $tanggal    = $request->tanggal ?? today()->toDateString();
        $kelasId    = $request->kelas_id;

        $absensi = [];
        $summary = ['hadir' => 0, 'terlambat' => 0, 'izin' => 0, 'sakit' => 0, 'alfa' => 0, 'total' => 0];

        if ($kelasId && $tahunAktif) {
            $records = AbsensiSiswa::with('siswa.user')
                ->where('kelas_id', $kelasId)
                ->whereDate('tanggal', $tanggal)
                ->orderBy('status')
                ->get();

            $absensi = $records->map(fn($a) => [
                'id'          => $a->id,
                'siswa_id'    => $a->siswa_id,
                'nama'        => $a->siswa?->nama_lengkap,
                'nis'         => $a->siswa?->nis,
                'jam_masuk'   => $a->jam_masuk ? substr($a->jam_masuk, 0, 5) : null,
                'jam_keluar'  => $a->jam_keluar ? substr($a->jam_keluar, 0, 5) : null,
                'status'      => $a->status,
                'status_label'=> $a->status_label,
                'status_color'=> $a->status_color,
                'keterangan'  => $a->keterangan,
            ]);

            foreach (['hadir', 'terlambat', 'izin', 'sakit', 'alfa'] as $s) {
                $summary[$s] = $records->where('status', $s)->count();
            }
            $summary['total'] = $records->count();
        }

        return Inertia::render('Superadmin/AbsensiSiswa/Index', [
            'absensi'    => $absensi,
            'summary'    => $summary,
            'kelas'      => Kelas::with('jurusan')
                ->where('tahun_akademik_id', $tahunAktif?->id ?? 0)
                ->where('is_active', true)
                ->orderBy('tingkat')->orderBy('nama')
                ->get()->map(fn($k) => [
                    'id'      => $k->id,
                    'nama'    => $k->nama,
                    'jurusan' => $k->jurusan?->kode,
                ]),
            'tahunAktif' => $tahunAktif?->only(['id', 'tahun', 'semester']),
            'filters'    => ['tanggal' => $tanggal, 'kelas_id' => $kelasId],
            'base_url'   => $baseUrl,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'siswa_id'   => ['required', 'exists:siswa,id'],
            'tanggal'    => ['required', 'date'],
            'status'     => ['required', 'in:hadir,terlambat,izin,sakit,alfa'],
            'jam_masuk'  => ['nullable', 'date_format:H:i'],
            'jam_keluar' => ['nullable', 'date_format:H:i'],
            'keterangan' => ['nullable', 'string', 'max:255'],
        ]);

        $siswa      = Siswa::findOrFail($request->siswa_id);
        $tahunAktif = TahunAkademik::getAktif();

        AbsensiSiswa::updateOrCreate(
            ['siswa_id' => $request->siswa_id, 'tanggal' => $request->tanggal],
            [
                'kelas_id'          => $siswa->kelas_id,
                'tahun_akademik_id' => $tahunAktif?->id,
                'jam_masuk'         => $request->jam_masuk,
                'jam_keluar'        => $request->jam_keluar,
                'status'            => $request->status,
                'keterangan'        => $request->keterangan,
                'dicatat_oleh'      => auth()->id(),
            ]
        );

        return back()->with('success', 'Absensi berhasil disimpan.');
    }

    public function update(Request $request, AbsensiSiswa $absensi): RedirectResponse
    {
        $request->validate([
            'status'     => ['required', 'in:hadir,terlambat,izin,sakit,alfa'],
            'jam_masuk'  => ['nullable', 'date_format:H:i'],
            'jam_keluar' => ['nullable', 'date_format:H:i'],
            'keterangan' => ['nullable', 'string', 'max:255'],
        ]);

        $absensi->update([
            'status'      => $request->status,
            'jam_masuk'   => $request->jam_masuk,
            'jam_keluar'  => $request->jam_keluar,
            'keterangan'  => $request->keterangan,
            'dicatat_oleh'=> auth()->id(),
        ]);

        return back()->with('success', 'Absensi berhasil diperbarui.');
    }

    public function markAlfaSekarang(Request $request): RedirectResponse
    {
        $request->validate([
            'kelas_id' => ['required', 'exists:kelas,id'],
            'tanggal'  => ['required', 'date'],
        ]);

        $tahunAktif = TahunAkademik::getAktif();
        $kelas      = Kelas::findOrFail($request->kelas_id);

        $siswaAktif = Siswa::where('kelas_id', $kelas->id)
            ->where('status', 'aktif')
            ->get();

        $marked = 0;
        foreach ($siswaAktif as $siswa) {
            $exists = AbsensiSiswa::where('siswa_id', $siswa->id)
                ->whereDate('tanggal', $request->tanggal)
                ->exists();

            if (!$exists) {
                AbsensiSiswa::create([
                    'siswa_id'          => $siswa->id,
                    'kelas_id'          => $kelas->id,
                    'tahun_akademik_id' => $tahunAktif?->id,
                    'tanggal'           => $request->tanggal,
                    'status'            => 'alfa',
                    'dicatat_oleh'      => auth()->id(),
                ]);
                $marked++;
            }
        }

        return back()->with('success', "{$marked} siswa ditandai alfa.");
    }

    public function generateAll(Request $request): RedirectResponse
    {
        $request->validate([
            'kelas_id' => ['required', 'exists:kelas,id'],
            'tanggal'  => ['required', 'date'],
        ]);

        \Artisan::call('absensi:mark-alfa', ['--date' => $request->tanggal]);

        return back()->with('success', 'Proses mark alfa selesai.');
    }
}
