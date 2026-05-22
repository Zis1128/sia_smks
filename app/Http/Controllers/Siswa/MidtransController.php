<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Pembayaran;
use App\Models\Tagihan;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MidtransController extends Controller
{
    public function __construct(private MidtransService $midtrans) {}

    /**
     * Buat Snap Token — dipanggil dari MidtransButton.tsx via fetch
     */
    public function checkout(Request $request): JsonResponse
    {
        $request->validate([
            'tagihan_id' => ['required', 'exists:tagihan,id'],
        ]);

        $siswa = auth()->user()->siswa;

        if (!$siswa) {
            return response()->json(['error' => 'Data siswa tidak ditemukan.'], 422);
        }

        $tagihan = Tagihan::with(['siswa', 'jenisPembayaran'])->findOrFail($request->tagihan_id);

        if ($tagihan->siswa_id !== $siswa->id) {
            return response()->json(['error' => 'Tagihan tidak valid.'], 403);
        }

        if ($tagihan->sisa <= 0) {
            return response()->json(['error' => 'Tagihan sudah lunas.'], 422);
        }

        // Cek pembayaran midtrans pending yang sudah ada
        $existing = Pembayaran::where('tagihan_id', $tagihan->id)
            ->where('metode', 'midtrans')
            ->where('status', 'pending')
            ->latest()
            ->first();

        if ($existing && $existing->catatan) {
            return response()->json([
                'snap_token'   => $existing->catatan,
                'order_id'     => $existing->midtrans_order_id,
                'jumlah'       => (int) $tagihan->sisa,
                'jumlah_format'=> $tagihan->sisa_format,
            ]);
        }

        DB::beginTransaction();
        try {
            $orderId    = 'ORD-' . $tagihan->id . '-' . time();
            $pembayaran = Pembayaran::create([
                'kode_pembayaran'   => Pembayaran::generateKode($tagihan->id),
                'tagihan_id'        => $tagihan->id,
                'siswa_id'          => $siswa->id,
                'jumlah'            => $tagihan->sisa,
                'metode'            => 'midtrans',
                'status'            => 'pending',
                'tanggal_bayar'     => now(),
                'midtrans_order_id' => $orderId,
            ]);

            $snapToken = $this->midtrans->createSnapToken($tagihan, $pembayaran);
            $pembayaran->update(['catatan' => $snapToken]);

            DB::commit();

            return response()->json([
                'snap_token'   => $snapToken,
                'order_id'     => $orderId,
                'jumlah'       => (int) $tagihan->sisa,
                'jumlah_format'=> $tagihan->sisa_format,
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Midtrans checkout: ' . $e->getMessage());
            return response()->json(['error' => 'Gagal membuat transaksi: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Redirect setelah bayar dari popup Snap
     * Fix: langsung verify jika settlement — tidak tunggu webhook (untuk localhost)
     */
    public function finish(Request $request): RedirectResponse
    {
        $orderId = $request->order_id;
        $status  = $request->transaction_status;

        Log::info("Midtrans finish callback: order={$orderId}, status={$status}");

        // Langsung update jika settlement/capture (penting untuk localhost dev)
        if (in_array($status, ['settlement', 'capture'])) {
            $pembayaran = Pembayaran::where('midtrans_order_id', $orderId)
                ->where('status', 'pending')
                ->first();

            if ($pembayaran) {
                $this->midtrans->markVerified($pembayaran, 'snap-finish');
            }
        }

        $message = match($status) {
            'settlement', 'capture' => '✅ Pembayaran berhasil! Tagihan telah diperbarui.',
            'pending'               => '⏳ Pembayaran sedang diproses bank. Tagihan akan diperbarui otomatis.',
            'deny'                  => '❌ Pembayaran ditolak bank. Coba metode lain.',
            'expire'                => '⏰ Sesi pembayaran kadaluarsa. Silakan coba lagi.',
            'cancel'                => '↩ Pembayaran dibatalkan.',
            default                 => "Status: {$status}",
        };

        return redirect('/siswa/tagihan')->with(
            in_array($status, ['settlement', 'capture']) ? 'success' : 'info',
            $message
        );
    }
}