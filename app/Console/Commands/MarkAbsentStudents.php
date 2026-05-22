<?php

namespace App\Console\Commands;

use App\Models\AbsensiSiswa;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use Carbon\Carbon;
use Illuminate\Console\Command;

class MarkAbsentStudents extends Command
{
    protected $signature   = 'absensi:mark-alfa {--date= : Tanggal (Y-m-d), default hari ini}';
    protected $description = 'Tandai siswa yang tidak hadir sebagai alfa';

    public function handle(): int
    {
        $date       = $this->option('date') ? Carbon::parse($this->option('date')) : today();
        $tahunAktif = TahunAkademik::getAktif();

        if (!$tahunAktif) {
            $this->error('Tidak ada tahun akademik aktif.');
            return self::FAILURE;
        }

        // Skip hari Minggu
        if ($date->isSunday()) {
            $this->info('Hari Minggu, skip.');
            return self::SUCCESS;
        }

        $this->info("Mark alfa untuk tanggal: {$date->format('d/m/Y')}");

        $kelas = Kelas::where('tahun_akademik_id', $tahunAktif->id)
            ->where('is_active', true)
            ->get();

        $totalAlfa = 0;

        foreach ($kelas as $k) {
            $siswaAktif = Siswa::where('kelas_id', $k->id)
                ->where('status', 'aktif')
                ->get();

            foreach ($siswaAktif as $siswa) {
                // Cek apakah sudah ada absensi hari ini
                $existing = AbsensiSiswa::where('siswa_id', $siswa->id)
                    ->whereDate('tanggal', $date)
                    ->exists();

                if (!$existing) {
                    $absensi = AbsensiSiswa::create([
                        'siswa_id'          => $siswa->id,
                        'kelas_id'          => $k->id,
                        'tahun_akademik_id' => $tahunAktif->id,
                        'tanggal'           => $date->toDateString(),
                        'status'            => 'alfa',
                        'keterangan'        => 'Tidak hadir tanpa keterangan',
                    ]);
                    $totalAlfa++;

                    // Kirim notif WA alfa ke orang tua
                    \App\Jobs\SendWaNotificationJob::dispatch('alfa_siswa', $absensi->id)
                        ->onQueue('notifications')
                        ->delay(now()->addSeconds(10));
                }
            }
        }

        $this->info("Selesai. {$totalAlfa} siswa ditandai alfa.");
        return self::SUCCESS;
    }
}