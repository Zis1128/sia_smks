<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kelas', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->tinyInteger('tingkat');
            $table->unsignedBigInteger('jurusan_id');
            $table->unsignedBigInteger('tahun_akademik_id');
            $table->unsignedBigInteger('wali_kelas_id')->nullable();
            $table->integer('kapasitas')->default(36);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('jurusan_id')->references('id')->on('jurusan')->cascadeOnDelete();
            $table->foreign('tahun_akademik_id')->references('id')->on('tahun_akademik')->cascadeOnDelete();
            $table->foreign('wali_kelas_id')->references('id')->on('users')->nullOnDelete();

            $table->unique(['nama', 'tahun_akademik_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kelas');
    }
};