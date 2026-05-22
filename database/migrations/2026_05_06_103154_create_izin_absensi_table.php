<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('izin_absensi', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('siswa_id');
            $table->unsignedBigInteger('kelas_id');
            $table->unsignedBigInteger('tahun_akademik_id');
            $table->date('tanggal_mulai');
            $table->date('tanggal_selesai');
            $table->enum('jenis', ['izin', 'sakit'])->default('izin');
            $table->text('keterangan');
            $table->string('surat_file')->nullable();       // upload surat
            $table->enum('status', ['pending', 'disetujui', 'ditolak'])->default('pending');
            $table->unsignedBigInteger('diproses_oleh')->nullable();  // user_id wali kelas
            $table->text('catatan_wali')->nullable();
            $table->timestamp('diproses_at')->nullable();
            $table->unsignedBigInteger('dibuat_oleh');      // user_id (bisa siswa/ortu/wali kelas)
            $table->timestamps();

            $table->foreign('siswa_id')->references('id')->on('siswa')->cascadeOnDelete();
            $table->foreign('kelas_id')->references('id')->on('kelas')->cascadeOnDelete();
            $table->foreign('tahun_akademik_id')->references('id')->on('tahun_akademik')->cascadeOnDelete();
            $table->foreign('diproses_oleh')->references('id')->on('users')->nullOnDelete();
            $table->foreign('dibuat_oleh')->references('id')->on('users')->cascadeOnDelete();

            $table->index(['siswa_id', 'tanggal_mulai']);
            $table->index(['kelas_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('izin_absensi');
    }
};