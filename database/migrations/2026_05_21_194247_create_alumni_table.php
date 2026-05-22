<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alumni', function (Blueprint $table) {
            $table->id();
            $table->foreignId('siswa_id')->constrained('siswa')->onDelete('cascade');
            $table->foreignId('jurusan_id')->nullable()->constrained('jurusan')->onDelete('set null');
            $table->string('tahun_lulus', 10);           // contoh: 2024
            $table->string('nomor_ijazah')->nullable();
            $table->enum('status', [
                'bekerja', 'kuliah', 'wirausaha', 'tidak_diketahui'
            ])->default('tidak_diketahui');
            $table->string('nama_instansi')->nullable();  // nama perusahaan/kampus
            $table->string('bidang')->nullable();         // posisi/jurusan kuliah
            $table->string('kota')->nullable();
            $table->string('kontak_terkini')->nullable(); // no HP terkini
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->unique('siswa_id');                   // 1 siswa = 1 record alumni
            $table->index(['tahun_lulus', 'jurusan_id']);
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alumni');
    }
};