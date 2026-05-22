<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\Jurusan;
use App\Models\Kelas;
use App\Models\OrangTua;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Barryvdh\DomPDF\Facade\Pdf;

class SiswaController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $perPage    = in_array((int)$request->per_page, [15,25,50,100]) ? (int)$request->per_page : 15;

        $siswa = Siswa::with(['kelas.jurusan', 'jurusan', 'user', 'orangTua'])
            ->when($request->search, fn($q) =>
                $q->where('nama_lengkap', 'like', "%{$request->search}%")
                  ->orWhere('nis', 'like', "%{$request->search}%")
                  ->orWhere('nisn', 'like', "%{$request->search}%")
            )
            ->when($request->kelas_id, fn($q) => $q->where('kelas_id', $request->kelas_id))
            ->when($request->jurusan_id, fn($q) => $q->where('jurusan_id', $request->jurusan_id))
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->orderBy('nama_lengkap')
            ->paginate($perPage)
            ->withQueryString();

        $transformed = $siswa->getCollection()->map(fn($s) => [
            'id'             => $s->id,
            'nis'            => $s->nis,
            'nisn'           => $s->nisn,
            'nama_lengkap'   => $s->nama_lengkap,
            'jenis_kelamin'  => $s->jenis_kelamin,
            'tanggal_lahir'  => $s->tanggal_lahir?->format('Y-m-d'),
            'tempat_lahir'   => $s->tempat_lahir,
            'alamat'         => $s->alamat,
            'no_hp'          => $s->no_hp,
            'no_hp_ortu'     => $s->no_hp_ortu,
            'nama_ayah'      => $s->nama_ayah,
            'nama_ibu'       => $s->nama_ibu,
            'rfid_uid'       => $s->rfid_uid,
            'device_pin'     => $s->device_pin,
            'foto_url'       => $s->foto_url,
            'status'         => $s->status,
            'kelas'          => $s->kelas ? ['id' => $s->kelas->id, 'nama' => $s->kelas->nama] : null,
            'jurusan'        => $s->jurusan ? ['id' => $s->jurusan->id, 'nama' => $s->jurusan->nama, 'kode' => $s->jurusan->kode] : null,
            'user'           => $s->user ? ['id' => $s->user->id, 'email' => $s->user->email] : null,
            'orang_tua'      => $s->orangTua->map(fn($o) => [
                'id'        => $o->id,
                'nama'      => $o->nama,
                'hubungan'  => $o->hubungan,
                'no_hp_wa'  => $o->no_hp_wa,
                'pekerjaan' => $o->pekerjaan,
                'alamat'    => $o->alamat,
            ])->values(),
        ]);
        $siswa->setCollection($transformed);

        return Inertia::render('Superadmin/Siswa/Index', [
            'siswaList' => $this->formatPagination($siswa),
            'kelasList' => Kelas::where('tahun_akademik_id', $tahunAktif?->id ?? 0)
                ->where('is_active', true)->orderBy('tingkat')->orderBy('nama')
                ->get(['id','nama','tingkat']),
            'jurusanList' => Jurusan::active()->orderBy('nama')->get(['id','kode','nama']),
            'filters'    => $request->only(['search','kelas_id','jurusan_id','status','per_page']),
            'summary'    => [
                'total'    => Siswa::count(),
                'aktif'    => Siswa::where('status','aktif')->count(),
                'nonaktif' => Siswa::where('status','nonaktif')->count(),
                'lulus'    => Siswa::where('status','lulus')->count(),
                'no_kelas' => Siswa::whereNull('kelas_id')->where('status','aktif')->count(),
            ],
        ]);
    }

    public function update(Request $request, Siswa $siswa): RedirectResponse
    {
        $request->validate([
            'nama_lengkap'  => ['required','string','max:100'],
            'nis'           => ['nullable','string','max:20'],
            'nisn'          => ['nullable','string','max:20'],
            'kelas_id'      => ['nullable','exists:kelas,id'],
            'jurusan_id'    => ['nullable','exists:jurusan,id'],
            'jenis_kelamin' => ['nullable','in:L,P'],
            'tanggal_lahir' => ['nullable','date'],
            'tempat_lahir'  => ['nullable','string','max:100'],
            'alamat'        => ['nullable','string'],
            'no_hp'         => ['nullable','string','max:20'],
            'nama_ayah'     => ['nullable','string','max:100'],
            'nama_ibu'      => ['nullable','string','max:100'],
            'no_hp_ortu'    => ['nullable','string','max:20'],
            'status'        => ['required','in:aktif,nonaktif,lulus,keluar'],
        ]);

        DB::beginTransaction();
        try {
            $jurusanId = $request->jurusan_id;
            if ($request->kelas_id) {
                $kelas     = Kelas::find($request->kelas_id);
                $jurusanId = $kelas?->jurusan_id ?? $jurusanId;
            }

            $siswa->update([
                'nama_lengkap'  => $request->nama_lengkap,
                'nis'           => $request->nis ?? $siswa->nis,
                'nisn'          => $request->nisn,
                'kelas_id'      => $request->kelas_id,
                'jurusan_id'    => $jurusanId,
                'jenis_kelamin' => $request->jenis_kelamin,
                'tanggal_lahir' => $request->tanggal_lahir,
                'tempat_lahir'  => $request->tempat_lahir,
                'alamat'        => $request->alamat,
                'no_hp'         => $request->no_hp,
                'nama_ayah'     => $request->nama_ayah,
                'nama_ibu'      => $request->nama_ibu,
                'no_hp_ortu'    => $request->no_hp_ortu,
                'status'        => $request->status,
            ]);

            // Update nama di user juga
            $siswa->user?->update(['name' => $request->nama_lengkap]);

            // Update / buat data orang tua
            if ($request->filled('ortu') && is_array($request->ortu)) {
                foreach ($request->ortu as $ortuData) {
                    if (!empty($ortuData['id'])) {
                        OrangTua::where('id', $ortuData['id'])
                            ->where('siswa_id', $siswa->id)
                            ->update([
                                'nama'      => $ortuData['nama']      ?? null,
                                'hubungan'  => $ortuData['hubungan']  ?? 'ayah',
                                'no_hp_wa'  => $ortuData['no_hp_wa']  ?? null,
                                'pekerjaan' => $ortuData['pekerjaan'] ?? null,
                                'alamat'    => $ortuData['alamat']    ?? null,
                            ]);
                    } elseif (!empty($ortuData['nama'])) {
                        OrangTua::create([
                            'siswa_id'  => $siswa->id,
                            'user_id'   => $siswa->user_id,
                            'nama'      => $ortuData['nama'],
                            'hubungan'  => $ortuData['hubungan'] ?? 'ayah',
                            'no_hp_wa'  => $ortuData['no_hp_wa'] ?? null,
                            'pekerjaan' => $ortuData['pekerjaan'] ?? null,
                            'alamat'    => $ortuData['alamat']   ?? null,
                        ]);
                    }
                }
            }

            DB::commit();
            return back()->with('success', "Data {$siswa->nama_lengkap} berhasil diperbarui.");
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("SiswaController update error: " . $e->getMessage());
            return back()->with('error', 'Gagal: ' . $e->getMessage());
        }
    }

    public function destroyOrtu(Siswa $siswa, OrangTua $orangTua): RedirectResponse
    {
        if ($orangTua->siswa_id !== $siswa->id) {
            return back()->with('error', 'Data tidak valid.');
        }
        $orangTua->delete();
        return back()->with('success', 'Data orang tua berhasil dihapus.');
    }

    public function exportPdf(Request $request)
    {
        $tahunAktif = TahunAkademik::getAktif();

        $siswaList = Siswa::with(['kelas','jurusan','orangTua'])
            ->when($request->kelas_id,   fn($q) => $q->where('kelas_id',   $request->kelas_id))
            ->when($request->jurusan_id, fn($q) => $q->where('jurusan_id', $request->jurusan_id))
            ->when($request->status,     fn($q) => $q->where('status',     $request->status))
            ->orderBy('nama_lengkap')
            ->get();

        $pdf = Pdf::loadView('pdf.daftar_siswa', [
            'siswaList'  => $siswaList,
            'tahun'      => $tahunAktif?->tahun ?? date('Y'),
            'tanggal'    => now()->translatedFormat('d F Y'),
        ])
        ->setPaper('a4', 'landscape')
        ->setOption('defaultFont', 'Arial')
        ->setOption('isHtml5ParserEnabled', true);

        return $pdf->download('Daftar_Siswa_' . date('Ymd') . '.pdf');
    }

    public function exportExcel(Request $request)
    {
        $siswaList = Siswa::with(['kelas','jurusan','orangTua'])
            ->when($request->kelas_id,   fn($q) => $q->where('kelas_id',   $request->kelas_id))
            ->when($request->jurusan_id, fn($q) => $q->where('jurusan_id', $request->jurusan_id))
            ->when($request->status,     fn($q) => $q->where('status',     $request->status))
            ->orderBy('nama_lengkap')
            ->get();

        $filename = 'Daftar_Siswa_' . date('Ymd') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($siswaList) {
            $file = fopen('php://output', 'w');
            // BOM untuk Excel agar baca UTF-8 dengan benar
            fputs($file, "\xEF\xBB\xBF");
            fputcsv($file, [
                'No','NIS','NISN','Nama Lengkap','JK','Tempat Lahir','Tanggal Lahir',
                'Kelas','Jurusan','No HP','Nama Ayah','Nama Ibu','No HP Ortu',
                'Nama Ortu 1','Hub','No WA Ortu 1','Status',
            ]);
            foreach ($siswaList as $i => $s) {
                $ortu1 = $s->orangTua->first();
                fputcsv($file, [
                    $i + 1,
                    $s->nis,
                    $s->nisn,
                    $s->nama_lengkap,
                    $s->jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
                    $s->tempat_lahir,
                    $s->tanggal_lahir?->format('d/m/Y'),
                    $s->kelas?->nama,
                    $s->jurusan?->nama,
                    $s->no_hp,
                    $s->nama_ayah,
                    $s->nama_ibu,
                    $s->no_hp_ortu,
                    $ortu1?->nama,
                    $ortu1?->hubungan,
                    $ortu1?->no_hp_wa,
                    $s->status,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}