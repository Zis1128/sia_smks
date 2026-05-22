<?php

namespace App\Console\Commands;

use App\Models\FingerspotLog;
use App\Services\AbsensiProcessorService;
use Illuminate\Console\Command;

class ProcessFingerspotLogs extends Command
{
    protected $signature   = 'fingerspot:process {--limit=100 : Jumlah log yang diproses per sekali jalan}';
    protected $description = 'Proses fingerspot_log menjadi data absensi siswa/guru';

    public function handle(AbsensiProcessorService $processor): int
    {
        $limit = (int) $this->option('limit');

        $logs = FingerspotLog::where('processed', false)
            ->orderBy('waktu')
            ->limit($limit)
            ->get();

        if ($logs->isEmpty()) {
            $this->info('Tidak ada log yang perlu diproses.');
            return self::SUCCESS;
        }

        $this->info("Memproses {$logs->count()} log...");

        $results = ['siswa' => 0, 'guru' => 0, 'unknown' => 0, 'error' => 0];

        foreach ($logs as $log) {
            $result = $processor->process($log);
            $results[$result]++;
        }

        $this->newLine();
        $this->table(
            ['Tipe', 'Jumlah'],
            [
                ['Absensi Siswa', $results['siswa']],
                ['Absensi Guru',  $results['guru']],
                ['UID Tidak Dikenal', $results['unknown']],
                ['Error', $results['error']],
            ]
        );

        return self::SUCCESS;
    }
}