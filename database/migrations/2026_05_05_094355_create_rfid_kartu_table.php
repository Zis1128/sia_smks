<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rfid_kartu', function (Blueprint $table) {
            $table->id();
            $table->string('uid', 50)->unique();
            $table->enum('user_type', ['siswa', 'guru']);
            $table->unsignedBigInteger('user_id');          // FK ke users
            $table->date('issued_at');
            $table->date('expired_at')->nullable();
            $table->enum('status', ['aktif', 'nonaktif', 'hilang', 'rusak'])->default('aktif');
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->index(['user_type', 'user_id']);
            $table->index('uid');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rfid_kartu');
    }
};