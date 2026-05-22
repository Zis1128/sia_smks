<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wa_log', function (Blueprint $table) {
            $table->id();
            $table->string('no_hp', 20);
            $table->string('nama_penerima')->nullable();
            $table->enum('tipe', ['absensi_masuk', 'absensi_pulang', 'tagihan', 'pengingat_tagihan', 'izin_disetujui', 'info']);
            $table->text('pesan');
            $table->integer('reference_id')->nullable();
            $table->string('reference_type')->nullable();
            $table->enum('status', ['pending', 'sent', 'failed'])->default('pending');
            $table->text('provider_response')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('no_hp');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wa_log');
    }
};