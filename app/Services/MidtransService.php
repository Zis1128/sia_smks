<?php

namespace App\Services;

use App\Models\Pembayaran;
use App\Models\Tagihan;
use Midtrans\Config;
use Midtrans\Snap;
use Illuminate\Support\Facades\Log;

class MidtransService
{
    public function __construct()
    {
        Config::$serverKey    = config('services.midtrans.server_key');
        Config::$isProduction = config('services.midtrans.is_production', false);
        Config::$isSanitized  = true;
        Config::$is3ds        = true;
    }

    /**
     * Buat Snap Token untuk Midtrans
     */
    public function createSnapToken(Tagihan $tagihan, Pembayaran $pembayaran): string
    {
        $siswa = $tagihan->siswa;
        $user  = $siswa?->user;

        $params = [
            'transaction_details' => [
                'order_id'     => $pembayaran->midtrans_order_id,
                'gross_amount' => (int) $tagihan->sisa,
            ],
            'customer_details' => [
                'first_name' => $siswa?->nama_lengkap ?? 'Siswa',
                'email'      => $user?->email ?? 'siswa@smks.sch.id',
                'phone'      => $user?->phone ?? '08000000000',
            ],
            'item_details' => [
                [
                    'id'       => 'TAGIHAN-' . $tagihan->id,
                    'price'    => (int) $tagihan->sisa,
                    'quantity' => 1,
                    'name'     => substr(
                        ($tagihan->jenisPembayaran?->nama ?? 'Tagihan') .
                        ($tagihan->nama_bulan ? ' - ' . $tagihan->nama_bulan . ' ' . $tagihan->tahun : ''),
                        0, 50
                    ),
                ],
            ],
            'callbacks' => [
                'finish' => url('/siswa/pembayaran/midtrans/finish'),
            ],
        ];

        return Snap::getSnapToken($params);
    }

    /**
     * Verifikasi signature key dari Midtrans
     */
    public function verifySignature(string $orderId, string $statusCode, string $grossAmount, string $signatureKey): bool
    {
        $serverKey = config('services.midtrans.server_key');
        $expected  = hash('sha512', $orderId . $statusCode . $grossAmount . $serverKey);
        return hash_equals($expected, $signatureKey);
    }

    /**
     * Proses payload webhook dari Midtrans
     */
    public function processWebhook(array $payload): array
    {
        $orderId           = $payload['order_id']           ?? '';
        $statusCode        = $payload['status_code']        ?? '';
        $grossAmount       = $payload['gross_amount']       ?? '';
        $transactionStatus = $payload['transaction_status'] ?? '';
        $fraudStatus       = $payload['fraud_status']       ?? '';
        $transactionId     = $payload['transaction_id']     ?? '';
        $signatureKey      = $payload['signature_key']      ?? '';
        $paymentType       = $payload['payment_type']       ?? '';

        Log::info("Midtrans webhook received", [
            'order_id'   => $orderId,
            'status'     => $transactionStatus,
            'fraud'      => $fraudStatus,
            'payment'    => $paymentType,
        ]);

        // Verifikasi signature
        if ($signatureKey && !$this->verifySignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
            Log::warning("Midtrans: signature tidak valid untuk order_id={$orderId}");
            return ['success' => false, 'message' => 'Invalid signature'];
        }

        // Cari pembayaran
        $pembayaran = Pembayaran::where('midtrans_order_id', $orderId)->first();

        if (!$pembayaran) {
            Log::warning("Midtrans: order tidak ditemukan order_id={$orderId}");
            return ['success' => false, 'message' => 'Order not found'];
        }

        // Update transaction_id
        $pembayaran->update(['midtrans_transaction_id' => $transactionId]);

        // Proses berdasarkan status
        if ($transactionStatus === 'capture') {
            if ($fraudStatus === 'challenge') {
                // Perlu review manual
                Log::warning("Midtrans: fraud challenge untuk order_id={$orderId}");
            } elseif ($fraudStatus === 'accept') {
                $this->markVerified($pembayaran, $paymentType);
            }

        } elseif ($transactionStatus === 'settlement') {
            $this->markVerified($pembayaran, $paymentType);

        } elseif ($transactionStatus === 'pending') {
            // Biarkan pending, tidak perlu update
            Log::info("Midtrans: pending untuk order_id={$orderId}");

        } elseif (in_array($transactionStatus, ['cancel', 'deny', 'expire'])) {
            $pembayaran->update([
                'status'        => 'rejected',
                'alasan_reject' => "Midtrans: {$transactionStatus}",
            ]);
            Log::info("Midtrans: {$transactionStatus} untuk order_id={$orderId}");
        }

        return [
            'success'  => true,
            'order_id' => $orderId,
            'status'   => $transactionStatus,
        ];
    }

    /**
     * Update pembayaran & tagihan menjadi verified/lunas
     */
    public function markVerified(Pembayaran $pembayaran, string $paymentType = ''): void
    {
        if ($pembayaran->status === 'verified') return; // Idempotent

        $pembayaran->update([
            'status'            => 'verified',
            'verified_at'       => now(),
            'diverifikasi_oleh' => null,
            'catatan'           => $pembayaran->catatan . ($paymentType ? " | via {$paymentType}" : ''),
        ]);

        $pembayaran->tagihan?->updateStatus();

        Log::info("Midtrans: pembayaran {$pembayaran->kode_pembayaran} verified");

        $pembayaran->siswa?->user?->notify(
    new \App\Notifications\PembayaranDiterimaNotification($pembayaran));
    }

    
}