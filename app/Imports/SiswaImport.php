<?php

namespace App\Imports;

use App\Models\Kelas;
use App\Models\OrangTua;
use App\Models\RfidKartu;
use App\Models\Siswa;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

// ✅ Hapus SkipsOnError & SkipsErrors — konflik dengan property $errors
class SiswaImport implements ToCollection, WithHeadingRow
{
    public array $imported      = [];
    public array $skipped       = [];
    public array $importErrors  = [];  // ← ganti dari $errors

    private array $kelasMap    = [];
    private int   $createdRfid = 0;
    private int   $createdOrtu = 0;

    public function __construct(private int $tahunAkademikId)
{
    // ✅ Pakai map() eksplisit sebelum toArray()
    $this->kelasMap = Kelas::where('tahun_akademik_id', $tahunAkademikId)
        ->where('is_active', true)
        ->get(['id', 'nama', 'jurusan_id'])
        ->mapWithKeys(fn($k) => [
            strtoupper(trim($k->nama)) => [
                'id'         => $k->id,
                'jurusan_id' => $k->jurusan_id,
            ]
        ])
        ->toArray();
}

    public function collection(Collection $rows): void
    {
        foreach ($rows as $i => $row) {
            $rowNum = $i + 2;

            // Cek jika seluruh row kosong, lewati tanpa catat sebagai error
            $rowValues = array_filter($row->toArray(), fn($v) => !empty(trim((string)$v)));
            if (empty($rowValues)) continue;

            try {
                $nis  = trim((string) ($row['nis']          ?? ''));
                $nama = trim((string) ($row['nama_lengkap'] ?? ''));

                if (empty($nis) || empty($nama)) {
                    $this->skipped[] = "Baris {$rowNum}: NIS atau nama kosong";
                    continue;
                }

                if (Siswa::where('nis', $nis)->exists()) {
                    $this->skipped[] = "Baris {$rowNum}: NIS {$nis} ({$nama}) sudah terdaftar";
                    continue;
                }

                $namaKelas = strtoupper(trim((string) ($row['kelas'] ?? '')));
                $kelasId   = isset($this->kelasMap[$namaKelas])
                    ? $this->kelasMap[$namaKelas]['id']
                    : null;
                $kelasData = $this->kelasMap[$namaKelas] ?? null;
                $jurusanId = $kelasData['jurusan_id'] ?? null;
                $noHp     = trim((string) ($row['no_hp']      ?? ''));
                $noHpOrtu = trim((string) ($row['no_hp_ortu'] ?? ''));
                $uidRfid  = strtoupper(trim((string) ($row['uid_rfid'] ?? '')));

                // Generate email siswa
                $email = trim((string) ($row['email'] ?? ''));
                if (empty($email)) {
                    $email = strtolower(str_replace(' ', '.', $nis)) . '@siswa.smks.sch.id';
                }
                if (User::where('email', $email)->exists()) {
                    $email = $nis . '@siswa.smks.sch.id';
                }

                DB::beginTransaction();

                // ── 1. Buat akun siswa ────────────────────────────────────
                $userSiswa = User::create([
                    'name'      => $nama,
                    'email'     => $email,
                    'password'  => Hash::make($noHp ?: $nis),
                    'phone'     => $noHp ?: null,
                    'is_active' => true,
                ]);
                $userSiswa->assignRole('siswa');

                // ── 2. Buat data siswa ────────────────────────────────────
                $siswa = Siswa::create([
                    'user_id'           => $userSiswa->id,
                    'nis'               => $nis,
                    'nisn'              => trim((string) ($row['nisn'] ?? '')) ?: null,
                    'nama_lengkap'      => $nama,
                    'jenis_kelamin'     => $this->parseJK($row['jenis_kelamin'] ?? ''),
                    'tanggal_lahir'     => $this->parseDate($row['tanggal_lahir'] ?? ''),
                    'tempat_lahir'      => trim((string) ($row['tempat_lahir'] ?? '')) ?: null,
                    'alamat'            => trim((string) ($row['alamat'] ?? '')) ?: null,
                    'no_hp'             => $noHp ?: null,
                    'no_hp_ortu'        => $noHpOrtu ?: null,
                    'jurusan_id'        => $jurusanId,
                    'kelas_id'          => $kelasId,
                    'tahun_akademik_id' => $this->tahunAkademikId,
                    'status'            => 'aktif',
                    'rfid_uid'          => $uidRfid ?: null,
                ]);

                // ── 3. Buat kartu RFID jika uid diisi ────────────────────
                if (!empty($uidRfid)) {
                    $rfidExists = RfidKartu::where('uid', $uidRfid)
                        ->where('status', 'aktif')
                        ->exists();

                    if (!$rfidExists) {
                        RfidKartu::create([
                            'uid'       => $uidRfid,
                            'user_id'   => $userSiswa->id,
                            'user_type' => 'siswa',
                            'status'    => 'aktif',
                            'issued_at' => now()->toDateString(),
                        ]);
                        $this->createdRfid++;
                    } else {
                        $this->skipped[] = "Baris {$rowNum}: UID {$uidRfid} sudah dipakai — RFID tidak didaftarkan";
                    }
                }

                // ── 4. Buat akun orang tua jika ada ─────────────────────
                $namaOrtu    = trim((string) ($row['nama_ortu']     ?? ''));
                $hubungan    = trim((string) ($row['hubungan_ortu']  ?? 'Orang Tua'));
                $emailOrtu   = trim((string) ($row['email_ortu']    ?? ''));
                $noHpOrtuCol = trim((string) ($row['no_hp_ortu']    ?? ''));

                if (!empty($namaOrtu)) {
                    if (empty($emailOrtu)) {
                        $emailOrtu = 'ortu.' . strtolower(str_replace(' ', '.', $nis)) . '@smks.sch.id';
                    }
                    if (User::where('email', $emailOrtu)->exists()) {
                        $emailOrtu = 'ortu.' . $nis . '@smks.sch.id';
                    }

                    $userOrtu = User::create([
                        'name'      => $namaOrtu,
                        'email'     => $emailOrtu,
                        'password'  => Hash::make($noHpOrtuCol ?: $nis),
                        'phone'     => $noHpOrtuCol ?: null,
                        'is_active' => true,
                    ]);
                    $userOrtu->assignRole('orang_tua');

                    OrangTua::create([
                        'user_id'  => $userOrtu->id,
                        'siswa_id' => $siswa->id,
                        'nama'     => $namaOrtu,
                        'hubungan' => $hubungan ?: 'Orang Tua',
                        'no_hp'    => $noHpOrtuCol ?: null,
                        'no_hp_wa'  => $noHpOrtuCol ?: null,
                        'email'    => $emailOrtu,
                    ]);

                    $this->createdOrtu++;
                }

                DB::commit();

                $rfidInfo = !empty($uidRfid) ? " + RFID" : "";
                $ortuInfo = !empty($namaOrtu) ? " + Ortu ({$namaOrtu})" : "";
                $this->imported[] = "{$nis} - {$nama}{$rfidInfo}{$ortuInfo}";

            } catch (\Exception $e) {
                DB::rollBack();
                $this->importErrors[] = "Baris {$rowNum}: " . $e->getMessage();  // ← ganti
            }
        }
    }

    public function getSummary(): array
    {
        return [
            'siswa' => count($this->imported),
            'rfid'  => $this->createdRfid,
            'ortu'  => $this->createdOrtu,
        ];
    }

    private function parseJK(mixed $val): string
    {
        $v = strtoupper(trim((string) $val));
        if (in_array($v, ['L', 'LAKI', 'LAKI-LAKI', 'LAKILAKI'])) return 'L';
        if (in_array($v, ['P', 'PEREMPUAN', 'WANITA']))            return 'P';
        return 'L';
    }

    private function parseDate(mixed $val): ?string
    {
        if (empty($val)) return null;
        try {
            if (is_numeric($val)) {
                return \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($val)
                    ->format('Y-m-d');
            }
            return \Carbon\Carbon::parse((string) $val)->format('Y-m-d');
        } catch (\Exception) {
            return null;
        }
    }
}