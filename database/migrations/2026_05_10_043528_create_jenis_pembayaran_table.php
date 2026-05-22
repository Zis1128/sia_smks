<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jenis_pembayaran', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 20)->unique();
            $table->string('nama');
            $table->enum('kategori', ['spp', 'du', 'seragam', 'kegiatan', 'lainnya'])->default('spp');
            $table->enum('periode', ['bulanan', 'semester', 'tahunan', 'sekali'])->default('bulanan');
            $table->decimal('jumlah', 12, 2);                   // nominal tagihan
            $table->unsignedBigInteger('tahun_akademik_id');
            $table->unsignedBigInteger('jurusan_id')->nullable(); // null = semua jurusan
            $table->enum('tingkat', ['X', 'XI', 'XII'])->nullable(); // null = semua tingkat
            $table->text('deskripsi')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('tahun_akademik_id')->references('id')->on('tahun_akademik')->cascadeOnDelete();
            $table->foreign('jurusan_id')->references('id')->on('jurusan')->nullOnDelete();

            $table->index(['tahun_akademik_id', 'is_active']);
            $table->index(['kategori', 'periode']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jenis_pembayaran');
    }
};