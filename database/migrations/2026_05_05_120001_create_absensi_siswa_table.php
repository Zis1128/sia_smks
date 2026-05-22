<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('absensi_siswa', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('siswa_id');
            $table->unsignedBigInteger('kelas_id')->nullable();
            $table->unsignedBigInteger('tahun_akademik_id');
            $table->date('tanggal');
            $table->time('jam_masuk')->nullable();
            $table->time('jam_keluar')->nullable();
            $table->enum('status', ['hadir', 'terlambat', 'izin', 'sakit', 'alfa'])->default('hadir');
            $table->text('keterangan')->nullable();
            $table->unsignedBigInteger('fingerspot_log_id')->nullable();
            $table->unsignedBigInteger('dicatat_oleh')->nullable(); // user_id yang input manual
            $table->timestamps();

            $table->foreign('siswa_id')->references('id')->on('siswa')->cascadeOnDelete();
            $table->foreign('kelas_id')->references('id')->on('kelas')->nullOnDelete();
            $table->foreign('tahun_akademik_id')->references('id')->on('tahun_akademik')->cascadeOnDelete();
            $table->foreign('fingerspot_log_id')->references('id')->on('fingerspot_log')->nullOnDelete();
            $table->foreign('dicatat_oleh')->references('id')->on('users')->nullOnDelete();

            $table->unique(['siswa_id', 'tanggal']);
            $table->index(['tanggal', 'status']);
            $table->index(['kelas_id', 'tanggal']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('absensi_siswa');
    }
};
