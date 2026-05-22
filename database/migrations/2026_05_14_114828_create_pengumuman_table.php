<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengumuman', function (Blueprint $table) {
            $table->id();
            $table->string('judul');
            $table->text('isi');
            $table->enum('sasaran', ['semua', 'siswa', 'guru', 'orang_tua', 'bendahara'])->default('semua');
            $table->enum('prioritas', ['normal', 'penting', 'mendesak'])->default('normal');
            $table->boolean('is_published')->default(false);
            $table->boolean('kirim_wa')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->timestamp('expired_at')->nullable();
            $table->unsignedBigInteger('dibuat_oleh');
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('dibuat_oleh')->references('id')->on('users')->cascadeOnDelete();
            $table->index(['is_published', 'sasaran']);
            $table->index('published_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengumuman');
    }
};