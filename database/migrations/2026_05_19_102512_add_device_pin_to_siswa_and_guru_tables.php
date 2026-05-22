<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Tambah kolom device_pin
        Schema::table('siswa', function (Blueprint $table) {
            $table->string('device_pin')->nullable()->unique()
                  ->after('rfid_uid')
                  ->comment('PIN di mesin fingerspot = NIS');
        });

        Schema::table('guru', function (Blueprint $table) {
            $table->string('device_pin')->nullable()->unique()
                  ->after('rfid_uid')
                  ->comment('PIN di mesin fingerspot = NIP');
        });

        // ✅ Auto-fill dari NIS/NIP yang sudah ada
        DB::statement("UPDATE siswa SET device_pin = nis WHERE device_pin IS NULL AND nis IS NOT NULL");
        DB::statement("UPDATE guru SET device_pin = nip WHERE device_pin IS NULL AND nip IS NOT NULL");
    }

    public function down(): void
    {
        Schema::table('siswa', function (Blueprint $table) {
            $table->dropColumn('device_pin');
        });
        Schema::table('guru', function (Blueprint $table) {
            $table->dropColumn('device_pin');
        });
    }
};