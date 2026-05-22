<?php

namespace App\Services;

use App\Models\JenisPembayaran;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TagihanService
{
    /**
     * Generate tagihan SPP untuk satu bulan — semua kelas atau kelas tertentu
     */
    public function generateSPP(int $bulan, int $tahun, ?int $kelasId = null, ?int $tahunAkademikId = null): array
    {
        $tahunAktif = $tahunAkademikId
            ? TahunAkademik::find($tahunAkademikId)
            : TahunAkademik::getAktif();

        if (!$tahunAktif) {
            return ['success' => false, 'message' => 'Tahun akademik aktif tidak ditemukan.', 'generated' => 0, 'skipped' => 0];
        }

        // Ambil semua jenis SPP yang aktif
        $jenisSPP = JenisPembayaran::where('kategori', 'spp')
            ->where('is_active', true)
            ->where('tahun_akademik_id', $tahunAktif->id)
            ->get();

        if ($jenisSPP->isEmpty()) {
            return ['success' => false, 'message' => 'Tidak ada jenis SPP aktif.', 'generated' => 0, 'skipped' => 0];
        }

        // Ambil kelas
        $kelasQuery = Kelas::where('tahun_akademik_id', $tahunAktif->id)
            ->where('is_active', true);

        if ($kelasId) $kelasQuery->where('id', $kelasId);

        $kelasList = $kelasQuery->get();
        $jatuhTempo = Carbon::create($tahun, $bulan, 10); // tanggal 10 tiap bulan

        $generated = 0;
        $skipped   = 0;

        DB::beginTransaction();
        try {
            foreach ($kelasList as $kelas) {
                // Cari jenis SPP yang sesuai tingkat kelas
                $jenisCocok = $jenisSPP->first(fn($j) =>
                    ($j->tingkat === null || $j->tingkat === $kelas->tingkat) &&
                    ($j->jurusan_id === null || $j->jurusan_id === $kelas->jurusan_id)
                );

                if (!$jenisCocok) continue;

                // Ambil semua siswa aktif di kelas
                $siswaDiKelas = Siswa::where('kelas_id', $kelas->id)
                    ->where('status', 'aktif')
                    ->get();

                foreach ($siswaDiKelas as $siswa) {
                    // Cek apakah sudah ada tagihan bulan ini
                    $exists = Tagihan::where('siswa_id', $siswa->id)
                        ->where('jenis_pembayaran_id', $jenisCocok->id)
                        ->where('bulan', $bulan)
                        ->where('tahun', $tahun)
                        ->exists();

                    if ($exists) {
                        $skipped++;
                        continue;
                    }

                    Tagihan::create([
                        'kode_tagihan'       => Tagihan::generateKode($siswa->id, 'SPP', $bulan, $tahun),
                        'siswa_id'           => $siswa->id,
                        'jenis_pembayaran_id'=> $jenisCocok->id,
                        'kelas_id'           => $kelas->id,
                        'tahun_akademik_id'  => $tahunAktif->id,
                        'bulan'              => $bulan,
                        'tahun'              => $tahun,
                        'jumlah'             => $jenisCocok->jumlah,
                        'jatuh_tempo'        => $jatuhTempo,
                        'status'             => 'belum_lunas',
                        'dibuat_oleh'        => auth()->id(),
                    ]);

                    $generated++;
                }
            }

            DB::commit();
            return [
                'success'   => true,
                'message'   => "Berhasil generate {$generated} tagihan SPP.",
                'generated' => $generated,
                'skipped'   => $skipped,
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Generate SPP error: ' . $e->getMessage());
            return ['success' => false, 'message' => $e->getMessage(), 'generated' => 0, 'skipped' => 0];
        }
    }

    /**
     * Generate tagihan Dana Ujian / Lainnya (non-bulanan) per kelas atau jurusan
     */
    public function generateTagihan(int $jenisPembayaranId, ?int $kelasId = null, ?int $tahunAkademikId = null): array
    {
        $jenis = JenisPembayaran::findOrFail($jenisPembayaranId);
        $tahunAktif = $tahunAkademikId
            ? TahunAkademik::find($tahunAkademikId)
            : TahunAkademik::getAktif();

        if (!$tahunAktif) {
            return ['success' => false, 'message' => 'Tahun akademik tidak ditemukan.', 'generated' => 0, 'skipped' => 0];
        }

        $kelasQuery = Kelas::where('tahun_akademik_id', $tahunAktif->id)
            ->where('is_active', true);

        if ($kelasId) $kelasQuery->where('id', $kelasId);
        if ($jenis->jurusan_id) $kelasQuery->where('jurusan_id', $jenis->jurusan_id);
        if ($jenis->tingkat) $kelasQuery->where('tingkat', $jenis->tingkat);

        $kelasList  = $kelasQuery->get();
        $now        = now();
        $jatuhTempo = $now->copy()->addDays(14);

        $generated = 0;
        $skipped   = 0;

        DB::beginTransaction();
        try {
            foreach ($kelasList as $kelas) {
                $siswaDiKelas = Siswa::where('kelas_id', $kelas->id)
                    ->where('status', 'aktif')
                    ->get();

                foreach ($siswaDiKelas as $siswa) {
                    $exists = Tagihan::where('siswa_id', $siswa->id)
                        ->where('jenis_pembayaran_id', $jenis->id)
                        ->where('tahun', $now->year)
                        ->exists();

                    if ($exists) { $skipped++; continue; }

                    Tagihan::create([
                        'kode_tagihan'       => Tagihan::generateKode($siswa->id, strtoupper($jenis->kategori), 0, $now->year),
                        'siswa_id'           => $siswa->id,
                        'jenis_pembayaran_id'=> $jenis->id,
                        'kelas_id'           => $kelas->id,
                        'tahun_akademik_id'  => $tahunAktif->id,
                        'bulan'              => null,
                        'tahun'              => $now->year,
                        'jumlah'             => $jenis->jumlah,
                        'jatuh_tempo'        => $jatuhTempo,
                        'status'             => 'belum_lunas',
                        'dibuat_oleh'        => auth()->id(),
                    ]);

                    $generated++;
                }
            }

            DB::commit();
            return [
                'success'   => true,
                'message'   => "Berhasil generate {$generated} tagihan {$jenis->nama}.",
                'generated' => $generated,
                'skipped'   => $skipped,
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Generate Tagihan error: ' . $e->getMessage());
            return ['success' => false, 'message' => $e->getMessage(), 'generated' => 0, 'skipped' => 0];
        }
    }
}
