<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fingerspot_device', function (Blueprint $table) {
            $table->id();
            $table->string('nama_device');
            $table->string('device_sn', 50)->unique();       // Serial Number dari fingerspot.io
            $table->string('model', 50)->default('Revo W-202BNC');
            $table->string('lokasi')->nullable();             // contoh: Pintu Utama, Gerbang Belakang
            $table->string('ip_address', 45)->nullable();
            $table->string('api_token', 255)->nullable();    // token dari fingerspot.io
            $table->enum('status', ['online', 'offline', 'error'])->default('offline');
            $table->timestamp('last_sync_at')->nullable();
            $table->integer('total_log')->default(0);
            $table->text('keterangan')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fingerspot_device');
    }
};