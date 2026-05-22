<?php

namespace App\Services;

use App\Models\AbsensiGuru;
use App\Models\AbsensiSiswa;
use App\Models\FingerspotLog;
use App\Models\RfidKartu;
use App\Models\TahunAkademik;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class AbsensiProcessorService
{
    // Jam masuk normal (sebelum jam ini = tepat waktu)
    private string $batasJamMasuk   = '07:30';
    // Jam pulang minimum
    private string $batasJamKeluar  = '13:00';

    /**
     * Proses satu log fingerspot → absensi siswa/guru
     * Return: 'siswa' | 'guru' | 'unknown' | 'error'
     */
    public function process(FingerspotLog $log): string
{
    try {
        $uid = strtoupper(trim($log->uid_kartu));

        $tahunAktif = TahunAkademik::getAktif();
        if (!$tahunAktif) {
            $log->update(['processed' => false, 'process_note' => 'Tidak ada tahun akademik aktif']);
            return 'error';
        }

        $waktu   = Carbon::parse($log->waktu);
        $tanggal = $waktu->toDateString();
        $jam     = $waktu->format('H:i:s');

        // ── 1. Coba match via RFID kartu ─────────────────────────
        $kartu = RfidKartu::where('uid', $uid)->where('status', 'aktif')->first();

        if ($kartu) {
            if ($kartu->user_type === 'siswa') {
                $this->processSiswa($log, $kartu, $tanggal, $jam, $tahunAktif->id);
                return 'siswa';
            } else {
                $this->processGuru($log, $kartu, $tanggal, $jam, $tahunAktif->id);
                return 'guru';
            }
        }

        // ── 2. Fallback: match via device_pin siswa (fingerprint) ─
        $siswa = \App\Models\Siswa::where('device_pin', $uid)->first();
        if ($siswa) {
            $dummyKartu         = new RfidKartu();
            $dummyKartu->user_id   = $siswa->user_id;
            $dummyKartu->user_type = 'siswa';
            $this->processSiswa($log, $dummyKartu, $tanggal, $jam, $tahunAktif->id);
            return 'siswa';
        }

        // ── 3. Fallback: match via device_pin guru (fingerprint) ──
        $guru = \App\Models\Guru::where('device_pin', $uid)->first();
        if ($guru) {
            $dummyKartu         = new RfidKartu();
            $dummyKartu->user_id   = $guru->user_id;
            $dummyKartu->user_type = 'guru';
            $this->processGuru($log, $dummyKartu, $tanggal, $jam, $tahunAktif->id);
            return 'guru';
        }

        // ── 4. Tidak ditemukan ────────────────────────────────────
        $log->update([
            'processed'    => true,
            'process_note' => "PIN/UID {$uid} tidak terdaftar",
        ]);
        return 'unknown';

    } catch (\Exception $e) {
        Log::error("AbsensiProcessor error log #{$log->id}: " . $e->getMessage());
        $log->update(['processed' => false, 'process_note' => 'Error: ' . $e->getMessage()]);
        return 'error';
    }
}

    private function processSiswa(
        FingerspotLog $log, RfidKartu $kartu,
        string $tanggal, string $jam, int $tahunId
    ): void {
        $siswa = \App\Models\Siswa::where('user_id', $kartu->user_id)->first();
        if (!$siswa) {
            $log->update(['processed' => true, 'process_note' => 'Data siswa tidak ditemukan']);
            return;
        }

        $existing = AbsensiSiswa::where('siswa_id', $siswa->id)
            ->where('tanggal', $tanggal)
            ->first();

        if (!$existing) {
            // Log pertama hari ini = JAM MASUK
            $status = $jam <= $this->batasJamMasuk . ':00' ? 'hadir' : 'terlambat';

            $absensi = AbsensiSiswa::create([
                'siswa_id'          => $siswa->id,
                'kelas_id'          => $siswa->kelas_id,
                'tahun_akademik_id' => $tahunId,
                'tanggal'           => $tanggal,
                'jam_masuk'         => $jam,
                'status'            => $status,
                'fingerspot_log_id' => $log->id,
            ]);

            // ✅ Tambah notif in-app ke siswa (bell icon dashboard)
            $siswa->user?->notify(new \App\Notifications\AbsensiMasukNotification($absensi));


            // Kirim notif WA masuk
            \App\Jobs\SendWaNotificationJob::dispatch('absensi_masuk_siswa', $absensi->id)
                ->onQueue('notifications')->delay(now()->addSeconds(5));

        } else {
            // Log berikutnya = JAM KELUAR (jika sudah lewat jam pulang minimum)
            if ($jam >= $this->batasJamKeluar . ':00' && !$existing->jam_keluar) {
                $existing->update(['jam_keluar' => $jam]);

                // Kirim notif WA pulang
                \App\Jobs\SendWaNotificationJob::dispatch('absensi_pulang_siswa', $existing->id)
                    ->onQueue('notifications')->delay(now()->addSeconds(5));
            }
        }

        $log->update(['processed' => true, 'process_note' => "Siswa: {$siswa->nama_lengkap}"]);
    }

    private function processGuru(
        FingerspotLog $log, RfidKartu $kartu,
        string $tanggal, string $jam, int $tahunId
    ): void {
        $existing = AbsensiGuru::where('guru_id', $kartu->user_id)
            ->where('tanggal', $tanggal)
            ->first();

        if (!$existing) {
            $status = $jam <= $this->batasJamMasuk . ':00' ? 'hadir' : 'terlambat';

            $absensi = AbsensiGuru::create([
                'guru_id'           => $kartu->user_id,
                'tahun_akademik_id' => $tahunId,
                'tanggal'           => $tanggal,
                'jam_masuk'         => $jam,
                'status'            => $status,
                'fingerspot_log_id' => $log->id,
            ]);

            // Kirim notif WA ke guru
            \App\Jobs\SendWaNotificationJob::dispatch('absensi_guru', $absensi->id)
                ->onQueue('notifications')->delay(now()->addSeconds(5));

        } else {
            if ($jam >= $this->batasJamKeluar . ':00' && !$existing->jam_keluar) {
                $existing->update(['jam_keluar' => $jam]);
            }
        }

        $user = \App\Models\User::find($kartu->user_id);
        $log->update(['processed' => true, 'process_note' => "Guru: {$user?->name}"]);
    }

    /**
     * Proses batch — semua log yang belum diproses
     */
    public function processBatch(int $limit = 100): array
    {
        $logs = FingerspotLog::where('processed', false)
            ->orderBy('waktu')
            ->limit($limit)
            ->get();

        $results = ['siswa' => 0, 'guru' => 0, 'unknown' => 0, 'error' => 0];

        foreach ($logs as $log) {
            $result = $this->process($log);
            $results[$result]++;
        }

        return $results;
    }
}