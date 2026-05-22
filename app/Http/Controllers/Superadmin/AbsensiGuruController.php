<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\AbsensiGuru;
use App\Models\TahunAkademik;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AbsensiGuruController extends Controller
{
    public function index(Request $request): Response
    {
        $user    = auth()->user();
        $baseUrl = $user->hasRole('waka_kurikulum')
        ? '/waka/absensi/guru'
        : '/superadmin/absensi-guru';
        $tahunAktif = TahunAkademik::getAktif();
        $tanggal    = $request->tanggal ?? today()->toDateString();
        $bulan      = $request->bulan   ?? today()->month;
        $tahun      = $request->tahun   ?? today()->year;
        $view       = $request->view    ?? 'harian';

        $absensi = [];
        $summary = ['hadir' => 0, 'terlambat' => 0, 'izin' => 0, 'sakit' => 0, 'alfa' => 0, 'total' => 0];

        if ($view === 'harian') {
            $guruUsers = User::role(['guru', 'wali_kelas', 'waka_kurikulum', 'bendahara'])
                ->orderBy('name')->get();

            $records = AbsensiGuru::with('guru')
                ->whereDate('tanggal', $tanggal)
                ->where('tahun_akademik_id', $tahunAktif?->id)
                ->get()->keyBy('guru_id');

            foreach ($guruUsers as $guru) {
                $absen = $records->get($guru->id);
                $absensi[] = [
                    'id'          => $absen?->id,
                    'guru_id'     => $guru->id,
                    'nama'        => $guru->name,
                    'email'       => $guru->email,
                    'role'        => $guru->getRoleNames()->first(),
                    'jam_masuk'   => $absen?->jam_masuk  ? substr($absen->jam_masuk, 0, 5)  : null,
                    'jam_keluar'  => $absen?->jam_keluar ? substr($absen->jam_keluar, 0, 5) : null,
                    'status'      => $absen?->status ?? 'belum',
                    'status_label'=> $absen?->status_label ?? 'Belum Absen',
                    'keterangan'  => $absen?->keterangan,
                ];
            }

            foreach (['hadir', 'terlambat', 'izin', 'sakit', 'alfa'] as $s) {
                $summary[$s] = collect($absensi)->where('status', $s)->count();
            }
            $summary['total'] = count($absensi);

        } else {
            $guruUsers = User::role(['guru', 'wali_kelas', 'waka_kurikulum'])
                ->orderBy('name')->get();

            $records = AbsensiGuru::whereMonth('tanggal', $bulan)
                ->whereYear('tanggal', $tahun)
                ->where('tahun_akademik_id', $tahunAktif?->id)
                ->get()->groupBy('guru_id');

            foreach ($guruUsers as $guru) {
                $gr = $records->get($guru->id, collect());
                $absensi[] = [
                    'guru_id'   => $guru->id,
                    'nama'      => $guru->name,
                    'role'      => $guru->getRoleNames()->first(),
                    'hadir'     => $gr->where('status', 'hadir')->count(),
                    'terlambat' => $gr->where('status', 'terlambat')->count(),
                    'izin'      => $gr->where('status', 'izin')->count(),
                    'sakit'     => $gr->where('status', 'sakit')->count(),
                    'alfa'      => $gr->where('status', 'alfa')->count(),
                    'total'     => $gr->count(),
                ];
            }
        }

        return Inertia::render('Superadmin/AbsensiGuru/Index', [
            'absensi'    => $absensi,
            'summary'    => $summary,
            'tahunAktif' => $tahunAktif?->only(['id', 'tahun', 'semester']),
            'filters'    => ['tanggal' => $tanggal, 'bulan' => $bulan, 'tahun' => $tahun, 'view' => $view],
            'base_url' => $baseUrl,
            ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'guru_id'    => ['required', 'exists:users,id'],
            'tanggal'    => ['required', 'date'],
            'status'     => ['required', 'in:hadir,terlambat,izin,sakit,alfa'],
            'jam_masuk'  => ['nullable', 'date_format:H:i'],
            'jam_keluar' => ['nullable', 'date_format:H:i'],
            'keterangan' => ['nullable', 'string', 'max:255'],
        ]);

        AbsensiGuru::updateOrCreate(
            ['guru_id' => $request->guru_id, 'tanggal' => $request->tanggal],
            [
                'tahun_akademik_id' => TahunAkademik::getAktif()?->id,
                'jam_masuk'         => $request->jam_masuk,
                'jam_keluar'        => $request->jam_keluar,
                'status'            => $request->status,
                'keterangan'        => $request->keterangan,
                'dicatat_oleh'      => auth()->id(),
            ]
        );

        return back()->with('success', 'Absensi guru berhasil disimpan.');
    }

    public function update(Request $request, AbsensiGuru $absensiGuru): RedirectResponse
    {
        $request->validate([
            'status'     => ['required', 'in:hadir,terlambat,izin,sakit,alfa'],
            'jam_masuk'  => ['nullable', 'date_format:H:i'],
            'jam_keluar' => ['nullable', 'date_format:H:i'],
            'keterangan' => ['nullable', 'string', 'max:255'],
        ]);

        $absensiGuru->update([
            'status'       => $request->status,
            'jam_masuk'    => $request->jam_masuk,
            'jam_keluar'   => $request->jam_keluar,
            'keterangan'   => $request->keterangan,
            'dicatat_oleh' => auth()->id(),
        ]);

        return back()->with('success', 'Absensi guru berhasil diperbarui.');
    }

    public function markAlfaGuru(Request $request): RedirectResponse
    {
        $request->validate(['tanggal' => ['required', 'date']]);

        $tahunAktif = TahunAkademik::getAktif();
        $guruUsers  = User::role(['guru', 'wali_kelas', 'waka_kurikulum', 'bendahara'])->get();

        $marked = 0;
        foreach ($guruUsers as $guru) {
            $exists = AbsensiGuru::where('guru_id', $guru->id)
                ->whereDate('tanggal', $request->tanggal)->exists();

            if (!$exists) {
                AbsensiGuru::create([
                    'guru_id'           => $guru->id,
                    'tahun_akademik_id' => $tahunAktif?->id,
                    'tanggal'           => $request->tanggal,
                    'status'            => 'alfa',
                    'dicatat_oleh'      => auth()->id(),
                ]);
                $marked++;
            }
        }

        return back()->with('success', "{$marked} guru ditandai alfa.");
    }
}
