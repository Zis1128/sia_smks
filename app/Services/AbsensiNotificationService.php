<?php

namespace App\Services;

use App\Models\AbsensiGuru;
use App\Models\AbsensiSiswa;
use App\Models\OrangTua;
use App\Models\Siswa;
use App\Models\User;

class AbsensiNotificationService
{
    public function __construct(private FonnteService $fonnte) {}

    // ─── Notifikasi Absensi Masuk Siswa ──────────────────────────────────────

    public function notifAbsensiMasukSiswa(AbsensiSiswa $absensi): void
    {
        $siswa  = $absensi->siswa;
        $kelas  = $absensi->kelas;

        if (!$siswa) return;

        $tanggal   = $absensi->tanggal->translatedFormat('l, d F Y');
        $jam       = $absensi->jam_masuk ? substr($absensi->jam_masuk, 0, 5) : '-';
        $statusMsg = match($absensi->status) {
            'hadir'     => "✅ *HADIR* tepat waktu",
            'terlambat' => "⚠️ *TERLAMBAT*",
            default     => "ℹ️ " . strtoupper($absensi->status),
        };

        $pesanOrtu = "🏫 *Informasi Absensi Siswa*\n\n"
            . "Yth. Orang Tua/Wali,\n\n"
            . "Putra/putri Anda:\n"
            . "👤 *{$siswa->nama_lengkap}*\n"
            . "🏛️ Kelas: {$kelas?->nama}\n\n"
            . "📅 {$tanggal}\n"
            . "⏰ Jam masuk: *{$jam}*\n"
            . "Status: {$statusMsg}\n\n"
            . "📍 SMKS Islam YPI 2 Way Jepara\n"
            . "_Pesan otomatis, tidak perlu dibalas._";

        $pesanSiswa = "🏫 *Konfirmasi Absensi*\n\n"
            . "Hai *{$siswa->nama_lengkap}*! 👋\n\n"
            . "✅ Absensi kamu tercatat:\n"
            . "📅 {$tanggal}\n"
            . "⏰ Jam masuk: *{$jam}*\n"
            . "Status: {$statusMsg}\n\n"
            . "Semangat belajar! 💪";

        // Kirim ke orang tua
        $this->kirimKeOrangTua($siswa, $pesanOrtu, 'absensi_masuk', $absensi->id, AbsensiSiswa::class);

        // Kirim ke siswa (jika punya no HP)
        if ($siswa->no_hp) {
            $this->fonnte->send(
                $siswa->no_hp, $pesanSiswa,
                'absensi_masuk', $absensi->id, AbsensiSiswa::class,
                $siswa->nama_lengkap
            );
        }
    }

    // ─── Notifikasi Absensi Pulang Siswa ─────────────────────────────────────

    public function notifAbsensiPulangSiswa(AbsensiSiswa $absensi): void
    {
        $siswa = $absensi->siswa;
        if (!$siswa || !$absensi->jam_keluar) return;

        $tanggal = $absensi->tanggal->translatedFormat('l, d F Y');
        $jam     = substr($absensi->jam_keluar, 0, 5);

        $pesanOrtu = "🏫 *Info Kepulangan Siswa*\n\n"
            . "Putra/putri Anda:\n"
            . "👤 *{$siswa->nama_lengkap}*\n\n"
            . "📅 {$tanggal}\n"
            . "🏠 Jam pulang: *{$jam}*\n\n"
            . "Siswa telah meninggalkan sekolah.\n"
            . "📍 SMKS Islam YPI 2 Way Jepara\n"
            . "_Pesan otomatis, tidak perlu dibalas._";

        $this->kirimKeOrangTua($siswa, $pesanOrtu, 'absensi_pulang', $absensi->id, AbsensiSiswa::class);
    }

    // ─── Notifikasi Absensi Alfa Siswa ────────────────────────────────────────

    public function notifAlfaSiswa(AbsensiSiswa $absensi): void
    {
        $siswa = $absensi->siswa;
        $kelas = $absensi->kelas;
        if (!$siswa) return;

        $tanggal = $absensi->tanggal->translatedFormat('l, d F Y');

        $pesanOrtu = "⚠️ *Peringatan Ketidakhadiran*\n\n"
            . "Yth. Orang Tua/Wali,\n\n"
            . "Putra/putri Anda:\n"
            . "👤 *{$siswa->nama_lengkap}*\n"
            . "🏛️ Kelas: {$kelas?->nama}\n\n"
            . "📅 {$tanggal}\n"
            . "❌ Status: *TIDAK HADIR (ALFA)*\n\n"
            . "Mohon konfirmasi ketidakhadiran kepada wali kelas.\n"
            . "📍 SMKS Islam YPI 2 Way Jepara";

        $this->kirimKeOrangTua($siswa, $pesanOrtu, 'absensi_masuk', $absensi->id, AbsensiSiswa::class);
    }

    // ─── Notifikasi Absensi Masuk Guru ───────────────────────────────────────

    public function notifAbsensiGuru(AbsensiGuru $absensi): void
    {
        $guru = $absensi->guru;
        if (!$guru || !$guru->phone) return;

        $tanggal   = $absensi->tanggal->translatedFormat('l, d F Y');
        $jam       = $absensi->jam_masuk ? substr($absensi->jam_masuk, 0, 5) : '-';
        $statusMsg = $absensi->status === 'terlambat' ? "⚠️ *TERLAMBAT*" : "✅ *HADIR*";

        $pesan = "🏫 *Konfirmasi Absensi Guru*\n\n"
            . "Hai *{$guru->name}*! 👋\n\n"
            . "📅 {$tanggal}\n"
            . "⏰ Jam masuk: *{$jam}*\n"
            . "Status: {$statusMsg}\n\n"
            . "Terima kasih! 🙏";

        $this->fonnte->send(
            $guru->phone, $pesan,
            'absensi_masuk', $absensi->id, AbsensiGuru::class,
            $guru->name
        );
    }

    // ─── Helper: Kirim ke Orang Tua ──────────────────────────────────────────

    private function kirimKeOrangTua(Siswa $siswa, string $pesan, string $tipe, int $refId, string $refType): void
    {
        // Dari tabel orang_tua
        $orangTuaList = OrangTua::where('siswa_id', $siswa->id)->get();

        foreach ($orangTuaList as $ot) {
            if ($ot->no_hp_wa) {
                $this->fonnte->send($ot->no_hp_wa, $pesan, $tipe, $refId, $refType, $ot->nama);
            }
        }

        // Fallback: dari kolom no_hp_ortu di tabel siswa
        if ($orangTuaList->isEmpty() && $siswa->no_hp_ortu) {
            $this->fonnte->send($siswa->no_hp_ortu, $pesan, $tipe, $refId, $refType, 'Orang Tua ' . $siswa->nama_lengkap);
        }
    }
}
