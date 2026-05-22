<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pembayaran', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pembayaran', 30)->unique();
            $table->unsignedBigInteger('tagihan_id');
            $table->unsignedBigInteger('siswa_id');
            $table->decimal('jumlah', 12, 2);
            $table->enum('metode', ['cash', 'transfer', 'midtrans'])->default('cash');
            $table->enum('status', ['pending', 'verified', 'rejected'])->default('pending');
            $table->string('bukti_transfer')->nullable();     // path file upload
            $table->string('bank_tujuan', 50)->nullable();
            $table->string('no_rekening', 30)->nullable();
            $table->string('nama_pengirim', 100)->nullable();
            $table->dateTime('tanggal_bayar');
            $table->text('catatan')->nullable();
            $table->unsignedBigInteger('diterima_oleh')->nullable();   // user bendahara
            $table->unsignedBigInteger('diverifikasi_oleh')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->text('alasan_reject')->nullable();
            $table->string('midtrans_order_id')->nullable();
            $table->string('midtrans_transaction_id')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('tagihan_id')->references('id')->on('tagihan')->cascadeOnDelete();
            $table->foreign('siswa_id')->references('id')->on('siswa')->cascadeOnDelete();
            $table->foreign('diterima_oleh')->references('id')->on('users')->nullOnDelete();
            $table->foreign('diverifikasi_oleh')->references('id')->on('users')->nullOnDelete();

            $table->index(['status', 'tanggal_bayar']);
            $table->index(['siswa_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pembayaran');
    }
};