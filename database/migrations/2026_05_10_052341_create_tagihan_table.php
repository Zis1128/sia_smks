<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tagihan', function (Blueprint $table) {
            $table->id();
            $table->string('kode_tagihan', 30)->unique();
            $table->unsignedBigInteger('siswa_id');
            $table->unsignedBigInteger('jenis_pembayaran_id');
            $table->unsignedBigInteger('kelas_id')->nullable();
            $table->unsignedBigInteger('tahun_akademik_id');
            $table->tinyInteger('bulan')->nullable();         // 1-12 untuk SPP bulanan
            $table->year('tahun');
            $table->decimal('jumlah', 12, 2);                // nominal tagihan
            $table->decimal('jumlah_bayar', 12, 2)->default(0); // total sudah dibayar
            $table->decimal('diskon', 12, 2)->default(0);    // diskon jika ada
            $table->enum('status', ['belum_lunas', 'sebagian', 'lunas'])->default('belum_lunas');
            $table->date('jatuh_tempo')->nullable();
            $table->text('keterangan')->nullable();
            $table->unsignedBigInteger('dibuat_oleh')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('siswa_id')->references('id')->on('siswa')->cascadeOnDelete();
            $table->foreign('jenis_pembayaran_id')->references('id')->on('jenis_pembayaran')->cascadeOnDelete();
            $table->foreign('kelas_id')->references('id')->on('kelas')->nullOnDelete();
            $table->foreign('tahun_akademik_id')->references('id')->on('tahun_akademik')->cascadeOnDelete();
            $table->foreign('dibuat_oleh')->references('id')->on('users')->nullOnDelete();

            $table->unique(['siswa_id', 'jenis_pembayaran_id', 'bulan', 'tahun'], 'tagihan_unique');
            $table->index(['status', 'jatuh_tempo']);
            $table->index(['siswa_id', 'status']);
            $table->index(['kelas_id', 'bulan', 'tahun']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tagihan');
    }
};