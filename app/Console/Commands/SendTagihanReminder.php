<?php

namespace App\Console\Commands;

use App\Services\TagihanReminderService;
use Illuminate\Console\Command;

class SendTagihanReminder extends Command
{
    protected $signature = 'tagihan:reminder
                            {--tipe=all : jatuh_tempo | terlambat | all}
                            {--kelas=   : ID kelas spesifik}';

    protected $description = 'Kirim reminder WA tagihan belum lunas';

    public function handle(TagihanReminderService $service): int
    {
        $tipe  = $this->option('tipe');
        $kelas = $this->option('kelas');

        $this->info("Mengirim reminder tagihan [{$tipe}]...");

        if ($kelas) {
            $result = $service->sendReminderKelas((int) $kelas);
            $this->printResult($result);
            return self::SUCCESS;
        }

        $results = [];

        if (in_array($tipe, ['jatuh_tempo', 'all'])) {
            $results[] = $service->sendReminderJatuhTempo();
        }

        if (in_array($tipe, ['terlambat', 'all'])) {
            $results[] = $service->sendReminderTerlambat();
        }

        foreach ($results as $result) {
            $this->printResult($result);
        }

        return self::SUCCESS;
    }

    private function printResult(array $r): void
    {
        $this->table(
            ['Tipe', 'Sent', 'Failed', 'Skip', 'Total Tagihan'],
            [[$r['tipe'], $r['sent'], $r['failed'], $r['skip'], $r['total']]]
        );
    }
}
