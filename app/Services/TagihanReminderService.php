<?php

namespace App\Services;

use App\Models\OrangTua;
use App\Models\ReminderLog;
use App\Models\Tagihan;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class TagihanReminderService
{
    public function __construct(private FonnteService $fonnte) {}

    /**
     * Kirim reminder H-3 sebelum jatuh tempo
     */
    public function sendReminderJatuhTempo(): array
    {
        $targetDate = now()->addDays(3)->toDateString();

        $tagihan = Tagihan::with(['siswa.kelas', 'jenisPembayaran'])
            ->whereIn('status', ['belum_lunas', 'sebagian'])
            ->whereDate('jatuh_tempo', $targetDate)
            ->get();

        return $this->processBatch($tagihan, 'jatuh_tempo',
            fn($t) => $this->templateJatuhTempo($t)
        );
    }

    /**
     * Kirim reminder tagihan yang sudah terlambat (setelah jatuh tempo)
     */
    public function sendReminderTerlambat(): array
    {
        $tagihan = Tagihan::with(['siswa.kelas', 'jenisPembayaran'])
            ->whereIn('status', ['belum_lunas', 'sebagian'])
            ->whereDate('jatuh_tempo', '<', now()->toDateString())
            ->whereNotNull('jatuh_tempo')
            ->get();

        return $this->processBatch($tagihan, 'terlambat',
            fn($t) => $this->templateTerlambat($t)
        );
    }

    /**
     * Kirim reminder manual untuk tagihan tertentu
     */
    public function sendManual(array $tagihanIds): array
    {
        $tagihan = Tagihan::with(['siswa.kelas', 'jenisPembayaran'])
            ->whereIn('id', $tagihanIds)
            ->whereIn('status', ['belum_lunas', 'sebagian'])
            ->get();

        return $this->processBatch($tagihan, 'manual',
            fn($t) => $this->templateManual($t)
        );
    }

    /**
     * Kirim reminder ke semua tagihan belum lunas per kelas
     */
    public function sendReminderKelas(int $kelasId): array
    {
        $tagihan = Tagihan::with(['siswa.kelas', 'jenisPembayaran'])
            ->where('kelas_id', $kelasId)
            ->whereIn('status', ['belum_lunas', 'sebagian'])
            ->get();

        return $this->processBatch($tagihan, 'manual',
            fn($t) => $this->templateManual($t)
        );
    }

    // ─── Internal ─────────────────────────────────────────────────────────────

    private function processBatch($tagihan, string $tipe, callable $templateFn): array
    {
        $sent   = 0;
        $failed = 0;
        $skip   = 0;

        foreach ($tagihan as $t) {
            $siswa = $t->siswa;
            if (!$siswa) { $skip++; continue; }

            // Cek sudah kirim reminder tipe ini hari ini
            $sudahKirim = ReminderLog::where('tagihan_id', $t->id)
                ->where('tipe', $tipe)
                ->whereDate('created_at', today())
                ->exists();

            if ($sudahKirim) { $skip++; continue; }

            // Ambil nomor HP tujuan (ortu & siswa)
            $targets = $this->getTargetNumbers($siswa);

            if (empty($targets)) { $skip++; continue; }

            $pesan = $templateFn($t);

            foreach ($targets as $noHp) {
                $success = $this->fonnte->send(
                    $noHp, $pesan, 'info',
                    $t->id, Tagihan::class,
                    $siswa->nama_lengkap
                );

                ReminderLog::create([
                    'tagihan_id' => $t->id,
                    'siswa_id'   => $siswa->id,
                    'no_hp'      => $noHp,
                    'tipe'       => $tipe,
                    'pesan'      => $pesan,
                    'status'     => $success ? 'sent' : 'failed',
                ]);

                $success ? $sent++ : $failed++;
            }
        }

        Log::info("TagihanReminder [{$tipe}]: {$sent} sent, {$failed} failed, {$skip} skip");

        return [
            'tipe'   => $tipe,
            'sent'   => $sent,
            'failed' => $failed,
            'skip'   => $skip,
            'total'  => $tagihan->count(),
        ];
    }

    private function getTargetNumbers($siswa): array
    {
        $numbers = [];

        // No HP orang tua dari tabel orang_tua
        $orangTua = OrangTua::where('siswa_id', $siswa->id)->get();
        foreach ($orangTua as $ot) {
            if ($ot->no_hp_wa) $numbers[] = $ot->no_hp_wa;
        }

        // Fallback: no_hp_ortu di tabel siswa
        if (empty($numbers) && $siswa->no_hp_ortu) {
            $numbers[] = $siswa->no_hp_ortu;
        }

        // No HP siswa sendiri
        if ($siswa->no_hp) {
            $numbers[] = $siswa->no_hp;
        }

        return array_unique(array_filter($numbers));
    }

    // ─── Templates ────────────────────────────────────────────────────────────

    private function templateJatuhTempo(Tagihan $t): string
    {
        $namaMapel = $t->jenisPembayaran?->nama ?? 'Tagihan';
        $periode   = $t->nama_bulan ? "{$t->nama_bulan} {$t->tahun}" : (string) $t->tahun;
        $sisa      = $t->sisa_format;
        $tempo     = $t->jatuh_tempo?->translatedFormat('d F Y') ?? '-';
        $kelas     = $t->siswa?->kelas?->nama ?? '-';
        $nama      = $t->siswa?->nama_lengkap ?? '-';
        $kode      = $t->kode_tagihan;
        $sekolah   = config('school.name', 'SMKS Islam YPI 2 Way Jepara');

        return "🔔 *PENGINGAT TAGIHAN*\n\n"
            . "Yth. Orang Tua/Wali,\n\n"
            . "Tagihan berikut akan jatuh tempo dalam *3 hari*:\n\n"
            . "👤 Siswa : *{$nama}*\n"
            . "🏫 Kelas : {$kelas}\n"
            . "📋 Jenis : {$namaMapel} — {$periode}\n"
            . "💰 Sisa  : *{$sisa}*\n"
            . "📅 Tempo : *{$tempo}*\n"
            . "🔑 Kode  : {$kode}\n\n"
            . "Mohon segera lakukan pembayaran sebelum jatuh tempo.\n\n"
            . "📍 {$sekolah}\n"
            . "_Pesan otomatis, tidak perlu dibalas._";
    }

    private function templateTerlambat(Tagihan $t): string
    {
        $namaMapel = $t->jenisPembayaran?->nama ?? 'Tagihan';
        $periode   = $t->nama_bulan ? "{$t->nama_bulan} {$t->tahun}" : (string) $t->tahun;
        $sisa      = $t->sisa_format;
        $tempo     = $t->jatuh_tempo?->translatedFormat('d F Y') ?? '-';
        $kelas     = $t->siswa?->kelas?->nama ?? '-';
        $nama      = $t->siswa?->nama_lengkap ?? '-';
        $kode      = $t->kode_tagihan;
        $sekolah   = config('school.name', 'SMKS Islam YPI 2 Way Jepara');

        // Hitung hari terlambat
        $hariTerlambat = $t->jatuh_tempo ? now()->diffInDays($t->jatuh_tempo) : 0;

        return "⚠️ *TAGIHAN BELUM DIBAYAR*\n\n"
            . "Yth. Orang Tua/Wali,\n\n"
            . "Tagihan berikut telah melewati jatuh tempo *{$hariTerlambat} hari*:\n\n"
            . "👤 Siswa : *{$nama}*\n"
            . "🏫 Kelas : {$kelas}\n"
            . "📋 Jenis : {$namaMapel} — {$periode}\n"
            . "💰 Sisa  : *{$sisa}*\n"
            . "📅 Tempo : {$tempo} (terlambat {$hariTerlambat} hari)\n"
            . "🔑 Kode  : {$kode}\n\n"
            . "⚠️ Mohon segera hubungi bendahara sekolah untuk menyelesaikan pembayaran.\n\n"
            . "📍 {$sekolah}";
    }

    private function templateManual(Tagihan $t): string
    {
        $namaMapel = $t->jenisPembayaran?->nama ?? 'Tagihan';
        $periode   = $t->nama_bulan ? "{$t->nama_bulan} {$t->tahun}" : (string) $t->tahun;
        $sisa      = $t->sisa_format;
        $nama      = $t->siswa?->nama_lengkap ?? '-';
        $kelas     = $t->siswa?->kelas?->nama ?? '-';
        $kode      = $t->kode_tagihan;
        $sekolah   = config('school.name', 'SMKS Islam YPI 2 Way Jepara');

        return "📢 *INFORMASI TAGIHAN*\n\n"
            . "Yth. Orang Tua/Wali *{$nama}*,\n\n"
            . "Berikut informasi tagihan yang belum diselesaikan:\n\n"
            . "🏫 Kelas : {$kelas}\n"
            . "📋 Jenis : {$namaMapel} — {$periode}\n"
            . "💰 Sisa  : *{$sisa}*\n"
            . "🔑 Kode  : {$kode}\n\n"
            . "Silakan segera melakukan pembayaran.\n"
            . "📍 {$sekolah}\n"
            . "_Pesan otomatis, tidak perlu dibalas._";
    }
}
