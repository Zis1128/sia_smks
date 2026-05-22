<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Pembayaran;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PembayaranController extends Controller
{
    /**
     * Upload bukti transfer untuk tagihan tertentu
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'tagihan_id'    => ['required', 'exists:tagihan,id'],
            'jumlah'        => ['required', 'numeric', 'min:1000'],
            'bank_tujuan'   => ['required', 'string', 'max:50'],
            'nama_pengirim' => ['required', 'string', 'max:100'],
            'tanggal_bayar' => ['required', 'date'],
            'bukti_transfer'=> ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
            'catatan'       => ['nullable', 'string', 'max:255'],
        ]);

        $user  = auth()->user();
        $siswa = $user->siswa;

        if (!$siswa) {
            return back()->with('error', 'Data siswa tidak ditemukan.');
        }

        $tagihan = Tagihan::findOrFail($request->tagihan_id);

        // Pastikan tagihan milik siswa ini
        if ($tagihan->siswa_id !== $siswa->id) {
            return back()->with('error', 'Tagihan tidak valid.');
        }

        // Cek apakah sudah ada pembayaran pending untuk tagihan ini
        $pending = Pembayaran::where('tagihan_id', $tagihan->id)
            ->where('status', 'pending')
            ->exists();

        if ($pending) {
            return back()->with('error', 'Sudah ada pembayaran yang menunggu verifikasi untuk tagihan ini.');
        }

        DB::beginTransaction();
        try {
            $buktiPath = $request->file('bukti_transfer')
                ->store('bukti-transfer', 'public');

            $pembayaran = Pembayaran::create([
                'kode_pembayaran'  => Pembayaran::generateKode($tagihan->id),
                'tagihan_id'       => $tagihan->id,
                'siswa_id'         => $siswa->id,
                'jumlah'           => $request->jumlah,
                'metode'           => 'transfer',
                'status'           => 'pending',
                'bukti_transfer'   => $buktiPath,
                'bank_tujuan'      => $request->bank_tujuan,
                'nama_pengirim'    => $request->nama_pengirim,
                'tanggal_bayar'    => $request->tanggal_bayar . ' 00:00:00',
                'catatan'          => $request->catatan,
            ]);

            DB::commit();
            // Setelah Pembayaran::create()
                $bendaharaUsers = \App\Models\User::role('bendahara')->get();
                \Illuminate\Support\Facades\Notification::send(
                    $bendaharaUsers,
                    new \App\Notifications\PembayaranMenungguNotification($pembayaran)
                );
            return back()->with('success', 'Bukti transfer berhasil dikirim. Menunggu verifikasi bendahara.');

                

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Gagal: ' . $e->getMessage());
        }

        
    }
    public function riwayat(Request $request): Response
{
    $user  = auth()->user();
    $siswa = $user->siswa;

    $pembayaran = Pembayaran::with(['tagihan.jenisPembayaran'])
        ->where('siswa_id', $siswa?->id)
        ->latest('tanggal_bayar')
        ->get()
        ->map(fn($p) => [
            'id'              => $p->id,
            'kode_pembayaran' => $p->kode_pembayaran,
            'tagihan'         => $p->tagihan?->jenisPembayaran?->nama ?? '-',
            'jumlah'          => $p->jumlah,
            'jumlah_format'   => 'Rp ' . number_format($p->jumlah, 0, ',', '.'),
            'metode'          => $p->metode,
            'status'          => $p->status,
            'tanggal_bayar'   => $p->tanggal_bayar,
            'tanggal_label'   => \Carbon\Carbon::parse($p->tanggal_bayar)
                ->translatedFormat('d F Y'),
            'bukti_url'       => $p->bukti_transfer
                ? asset('storage/' . $p->bukti_transfer)
                : null,
        ]);

    return Inertia::render('Siswa/Pembayaran/Riwayat', [
        'pembayaran' => $pembayaran,
    ]);
}
}
