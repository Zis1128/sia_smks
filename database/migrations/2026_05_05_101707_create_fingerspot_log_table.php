<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fingerspot_log', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('device_id');
            $table->string('uid_kartu', 50);
            $table->dateTime('waktu');
            $table->text('raw_data')->nullable();
            $table->boolean('processed')->default(false);
            $table->string('process_note')->nullable();
            $table->timestamps();

            $table->foreign('device_id')
                  ->references('id')->on('fingerspot_device')
                  ->cascadeOnDelete();

            $table->index(['uid_kartu', 'waktu']);
            $table->index(['processed', 'waktu']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fingerspot_log');
    }
};
