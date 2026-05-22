<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reminder_log', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('tagihan_id');
            $table->unsignedBigInteger('siswa_id');
            $table->string('no_hp', 20);
            $table->enum('tipe', ['jatuh_tempo', 'terlambat', 'manual']);
            $table->text('pesan');
            $table->enum('status', ['sent', 'failed'])->default('sent');
            $table->timestamps();

            $table->foreign('tagihan_id')->references('id')->on('tagihan')->cascadeOnDelete();
            $table->foreign('siswa_id')->references('id')->on('siswa')->cascadeOnDelete();
            $table->index(['tagihan_id', 'tipe']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reminder_log');
    }
};