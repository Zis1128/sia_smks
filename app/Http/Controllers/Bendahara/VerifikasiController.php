<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\Pembayaran;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VerifikasiController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $pembayaran = Pembayaran::with(['siswa.kelas', 'tagihan.jenisPembayaran'])
            ->where('metode', 'transfer')
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when(!$request->status, fn($q) => $q->where('status', 'pending'))
            ->latest('tanggal_bayar')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Bendahara/Verifikasi/Index', [
            'pembayaran' => $this->formatPagination($pembayaran),
            'filters'    => $request->only(['status']),
            'summary'    => [
                'pending'  => Pembayaran::where('metode', 'transfer')->where('status', 'pending')->count(),
                'verified' => Pembayaran::where('metode', 'transfer')->where('status', 'verified')->count(),
                'rejected' => Pembayaran::where('metode', 'transfer')->where('status', 'rejected')->count(),
            ],
        ]);
    }

    public function verify(Request $request, Pembayaran $pembayaran): RedirectResponse
    {
        if ($pembayaran->status !== 'pending') {
            return back()->with('error', 'Pembayaran ini sudah diproses.');
        }

        DB::beginTransaction();
        try {
            $pembayaran->update([
                'status'            => 'verified',
                'diverifikasi_oleh' => auth()->id(),
                'verified_at'       => now(),
                'catatan'           => $request->catatan,
            ]);

            // Update status tagihan
            $pembayaran->tagihan?->updateStatus();

            DB::commit();
            // Setelah markVerified
            $pembayaran->siswa?->user?->notify(
                new \App\Notifications\PembayaranDiterimaNotification($pembayaran)
            );
            return back()->with('success', 'Pembayaran berhasil diverifikasi.');

            

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Gagal: ' . $e->getMessage());
        }
    }

    public function reject(Request $request, Pembayaran $pembayaran): RedirectResponse
    {
        $request->validate([
            'alasan_reject' => ['required', 'string', 'max:255'],
        ]);

        if ($pembayaran->status !== 'pending') {
            return back()->with('error', 'Pembayaran ini sudah diproses.');
        }

        $pembayaran->update([
            'status'            => 'rejected',
            'alasan_reject'     => $request->alasan_reject,
            'diverifikasi_oleh' => auth()->id(),
            'verified_at'       => now(),
        ]);

        return back()->with('success', 'Pembayaran ditolak. Siswa perlu mengupload ulang bukti.');
    }
}
