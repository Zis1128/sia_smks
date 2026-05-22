<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\Kelas;
use App\Models\Pembayaran;
use App\Models\Siswa;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PembayaranController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();

        $pembayaran = Pembayaran::with([
            'siswa', 'tagihan.jenisPembayaran',
            'diterimaPenerima',
        ])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->metode, fn($q) => $q->where('metode', $request->metode))
            ->when($request->tanggal, fn($q) => $q->whereDate('tanggal_bayar', $request->tanggal))
            ->when($request->search, fn($q) =>
                $q->where('kode_pembayaran', 'like', "%{$request->search}%")
                  ->orWhereHas('siswa', fn($s) =>
                    $s->where('nama_lengkap', 'like', "%{$request->search}%")
                      ->orWhere('nis', 'like', "%{$request->search}%")
                  )
            )
            ->latest('tanggal_bayar')
            ->paginate(20)
            ->withQueryString();

        $today = now()->toDateString();
        $summary = [
            'total_hari'   => Pembayaran::whereDate('tanggal_bayar', $today)->where('status', 'verified')->sum('jumlah'),
            'count_hari'   => Pembayaran::whereDate('tanggal_bayar', $today)->where('status', 'verified')->count(),
            'pending'      => Pembayaran::where('status', 'pending')->count(),
            'total_bulan'  => Pembayaran::whereMonth('tanggal_bayar', now()->month)
                ->whereYear('tanggal_bayar', now()->year)
                ->where('status', 'verified')->sum('jumlah'),
        ];

        return Inertia::render('Bendahara/Pembayaran/Index', [
            'pembayaran' => $this->formatPagination($pembayaran),
            'kelas'      => Kelas::with('jurusan')
                ->where('tahun_akademik_id', $tahunAktif?->id ?? 0)
                ->orderBy('tingkat')->orderBy('nama')
                ->get(['id','nama'])
                ->map(fn($k) => ['id' => $k->id, 'nama' => $k->nama]),
            'filters'    => $request->only(['search','status','metode','tanggal']),
            'summary'    => $summary,
        ]);
    }

    /**
     * Form input pembayaran cash — cari siswa & tagihan
     */
    public function create(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();
        $siswa      = null;
        $tagihan    = collect();

        if ($request->siswa_id) {
            $siswa = Siswa::with('kelas')->find($request->siswa_id);
            if ($siswa) {
                $tagihan = Tagihan::with('jenisPembayaran')
                    ->where('siswa_id', $siswa->id)
                    ->where('status', '!=', 'lunas')
                    ->where('tahun_akademik_id', $tahunAktif?->id)
                    ->orderBy('jatuh_tempo')
                    ->get()
                    ->map(fn($t) => [
                        'id'           => $t->id,
                        'kode'         => $t->kode_tagihan,
                        'jenis'        => $t->jenisPembayaran?->nama,
                        'nama_bulan'   => $t->nama_bulan,
                        'tahun'        => $t->tahun,
                        'jumlah'       => (float) $t->jumlah,
                        'sisa'         => (float) $t->sisa,
                        'sisa_format'  => $t->sisa_format,
                        'status'       => $t->status,
                        'jatuh_tempo'  => $t->jatuh_tempo?->format('Y-m-d'),
                        'is_overdue'   => $t->is_overdue,
                    ]);
            }
        }

        // Daftar semua siswa untuk autocomplete
        $daftarSiswa = Siswa::with('kelas')
            ->where('status', 'aktif')
            ->when($request->q, fn($q) =>
                $q->where('nama_lengkap', 'like', "%{$request->q}%")
                  ->orWhere('nis', 'like', "%{$request->q}%")
            )
            ->orderBy('nama_lengkap')
            ->limit(30)
            ->get(['id','nis','nama_lengkap','kelas_id'])
            ->map(fn($s) => [
                'id'    => $s->id,
                'label' => "{$s->nama_lengkap} ({$s->nis})",
                'nama'  => $s->nama_lengkap,
                'nis'   => $s->nis,
                'kelas' => $s->kelas?->nama,
            ]);

        return Inertia::render('Bendahara/Pembayaran/Create', [
            'siswa'       => $siswa ? [
                'id'    => $siswa->id,
                'nama'  => $siswa->nama_lengkap,
                'nis'   => $siswa->nis,
                'kelas' => $siswa->kelas?->nama,
            ] : null,
            'tagihan'     => $tagihan,
            'daftarSiswa' => $daftarSiswa,
            'filters'     => ['siswa_id' => $request->siswa_id, 'q' => $request->q],
        ]);
    }

    /**
     * Simpan pembayaran cash — langsung verified
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'tagihan_id'   => ['required', 'exists:tagihan,id'],
            'jumlah'       => ['required', 'numeric', 'min:1000'],
            'tanggal_bayar'=> ['required', 'date'],
            'catatan'      => ['nullable', 'string', 'max:255'],
        ]);

        $tagihan = Tagihan::findOrFail($request->tagihan_id);

        // Validasi jumlah tidak melebihi sisa
        if ($request->jumlah > $tagihan->sisa + 0.01) {
            return back()->withErrors(['jumlah' => "Jumlah bayar (Rp " . number_format($request->jumlah, 0, ',', '.') . ") melebihi sisa tagihan (" . $tagihan->sisa_format . ")"])->withInput();
        }

        DB::beginTransaction();
        try {
            $pembayaran = Pembayaran::create([
                'kode_pembayaran'  => Pembayaran::generateKode($tagihan->id),
                'tagihan_id'       => $tagihan->id,
                'siswa_id'         => $tagihan->siswa_id,
                'jumlah'           => $request->jumlah,
                'metode'           => 'cash',
                'status'           => 'verified',   // cash langsung verified
                'tanggal_bayar'    => $request->tanggal_bayar . ' ' . now()->format('H:i:s'),
                'catatan'          => $request->catatan,
                'diterima_oleh'    => auth()->id(),
                'diverifikasi_oleh'=> auth()->id(),
                'verified_at'      => now(),
            ]);

            // Update status tagihan
            $tagihan->updateStatus();

            DB::commit();
            return redirect()->route('bendahara.pembayaran.create', ['siswa_id' => $tagihan->siswa_id])
                ->with('success', "Pembayaran {$pembayaran->kode_pembayaran} berhasil dicatat. Tagihan {$tagihan->status_label}.");

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Gagal menyimpan: ' . $e->getMessage());
        }
    }

    /**
     * Detail pembayaran
     */
    public function show(Pembayaran $pembayaran): Response
    {
        $pembayaran->load(['siswa.kelas', 'tagihan.jenisPembayaran', 'diterimaPenerima']);

        return Inertia::render('Bendahara/Pembayaran/Show', [
            'pembayaran' => [
                'id'               => $pembayaran->id,
                'kode_pembayaran'  => $pembayaran->kode_pembayaran,
                'tanggal_bayar'    => $pembayaran->tanggal_bayar->format('Y-m-d H:i'),
                'tanggal_label'    => $pembayaran->tanggal_bayar->translatedFormat('l, d F Y — H:i'),
                'jumlah'           => (float) $pembayaran->jumlah,
                'jumlah_format'    => $pembayaran->jumlah_format,
                'metode'           => $pembayaran->metode,
                'metode_label'     => $pembayaran->metode_label,
                'status'           => $pembayaran->status,
                'status_label'     => $pembayaran->status_label,
                'status_color'     => $pembayaran->status_color,
                'catatan'          => $pembayaran->catatan,
                'diterima_oleh'    => $pembayaran->diterimaPenerima?->name,
                'siswa' => [
                    'nama'  => $pembayaran->siswa?->nama_lengkap,
                    'nis'   => $pembayaran->siswa?->nis,
                    'kelas' => $pembayaran->siswa?->kelas?->nama,
                ],
                'tagihan' => [
                    'kode'       => $pembayaran->tagihan?->kode_tagihan,
                    'jenis'      => $pembayaran->tagihan?->jenisPembayaran?->nama,
                    'nama_bulan' => $pembayaran->tagihan?->nama_bulan,
                    'tahun'      => $pembayaran->tagihan?->tahun,
                    'jumlah'     => $pembayaran->tagihan?->jumlah_format,
                    'status'     => $pembayaran->tagihan?->status_label,
                ],
            ],
        ]);
    }

    public function destroy(Pembayaran $pembayaran): RedirectResponse
    {
        if ($pembayaran->status === 'verified') {
            return back()->with('error', 'Pembayaran yang sudah diverifikasi tidak bisa dihapus. Hubungi admin.');
        }
        $pembayaran->delete();
        return back()->with('success', 'Pembayaran berhasil dihapus.');
    }
}
