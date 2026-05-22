<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mata_pelajaran', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 20)->unique();
            $table->string('nama');
            $table->enum('jenis', ['umum', 'produktif', 'mulok'])->default('umum');
            $table->unsignedBigInteger('jurusan_id')->nullable(); // null = lintas jurusan
            $table->integer('jam_per_minggu')->default(2);
            $table->integer('kkm')->default(75);
            $table->text('deskripsi')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('jurusan_id')
                  ->references('id')->on('jurusan')
                  ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mata_pelajaran');
    }
};