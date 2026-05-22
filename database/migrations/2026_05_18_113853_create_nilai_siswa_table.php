<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nilai_siswa', function (Blueprint $table) {
            $table->id();
            $table->foreignId('siswa_id')->constrained('siswa')->cascadeOnDelete();
            $table->foreignId('mata_pelajaran_id')->constrained('mata_pelajaran')->cascadeOnDelete();
            $table->foreignId('kelas_id')->constrained('kelas')->cascadeOnDelete();
            $table->foreignId('tahun_akademik_id')->constrained('tahun_akademik')->cascadeOnDelete();
            $table->tinyInteger('semester')->default(1)->comment('1=Ganjil, 2=Genap');

            // Komponen Asesmen Formatif
            $table->json('nilai_harian')->nullable()->comment('Array nilai harian');
            $table->json('nilai_tugas')->nullable()->comment('Array nilai tugas');
            $table->json('nilai_praktik')->nullable()->comment('Array nilai praktik');
            $table->decimal('rata_formatif', 5, 2)->nullable()->comment('Rata-rata formatif otomatis');

            // Nilai Sikap
            $table->decimal('nilai_sikap', 5, 2)->nullable();
            $table->char('predikat_sikap', 1)->nullable()->comment('A/B/C/D');
            $table->string('deskripsi_sikap')->nullable();

            // Sumatif
            $table->decimal('sts', 5, 2)->nullable()->comment('Sumatif Tengah Semester');
            $table->decimal('sas', 5, 2)->nullable()->comment('Sumatif Akhir Semester');

            // Nilai Akhir (dihitung otomatis)
            $table->decimal('nilai_akhir', 5, 2)->nullable();
            $table->char('predikat', 1)->nullable()->comment('A/B/C/D');
            $table->string('catatan')->nullable();

            // Status & Audit
            $table->enum('status', ['draft', 'final'])->default('draft');
            $table->foreignId('inputted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('finalized_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('finalized_at')->nullable();

            $table->timestamps();
            $table->softDeletes();

            // Unique per siswa per mapel per semester per tahun
            $table->unique(['siswa_id', 'mata_pelajaran_id', 'tahun_akademik_id', 'semester'], 'unique_nilai');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nilai_siswa');
    }
};