<?php

namespace App\Exports;

use App\Models\Kelas;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class SiswaTemplateExport implements FromArray, WithHeadings, WithStyles, WithColumnWidths, WithTitle
{
    public function __construct(private int $tahunAkademikId) {}

    public function title(): string { return 'Data Siswa'; }

    public function headings(): array
    {
        return [
            // Data Siswa
            'nis', 'nisn', 'nama_lengkap', 'jenis_kelamin',
            'tempat_lahir', 'tanggal_lahir', 'alamat', 'kelas',
            'no_hp', 'email',
            // RFID
            'uid_rfid',
            // Orang Tua
            'no_hp_ortu', 'nama_ortu', 'hubungan_ortu', 'email_ortu',
        ];
    }

    public function array(): array
    {
        return [
            [
                '2024001', '1234567890', 'Ahmad Fauzi', 'L',
                'Lampung', '2007-05-15', 'Jl. Merdeka No. 1', 'X AKL 1',
                '081234567890', '',
                'A1B2C3D4',
                '082345678901', 'Bapak Fauzi', 'Ayah', '',
            ],
            [
                '2024002', '1234567891', 'Siti Rahayu', 'P',
                'Way Jepara', '2007-03-20', 'Jl. Mawar No. 5', 'X AKL 1',
                '081234567891', '',
                '',
                '083456789012', 'Ibu Rahayu', 'Ibu', 'ibu.rahayu@gmail.com',
            ],
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        // Header siswa — biru
        $sheet->getStyle('A1:J1')->applyFromArray([
            'font'      => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1D4ED8']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        // Header RFID — hijau
        $sheet->getStyle('K1')->applyFromArray([
            'font'      => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '16A34A']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        // Header orang tua — ungu
        $sheet->getStyle('L1:O1')->applyFromArray([
            'font'      => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '7C3AED']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        // Data rows
        $sheet->getStyle('A2:O3')->applyFromArray([
            'fill'    => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'F8FAFC']],
            'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'E2E8F0']]],
        ]);

        // Keterangan
        $notes = [
            'A5'  => '📋 PETUNJUK PENGISIAN:',
            'A6'  => '* Kolom nis dan nama_lengkap WAJIB diisi',
            'A7'  => '* jenis_kelamin: L (Laki-laki) atau P (Perempuan)',
            'A8'  => '* tanggal_lahir format: YYYY-MM-DD (contoh: 2007-05-15)',
            'A9'  => '* kelas harus sesuai nama kelas di sistem (lihat kolom P)',
            'A10' => '* email dikosongkan = auto generate dari NIS',
            'A11' => '',
            'A12' => '🟢 RFID (kolom K):',
            'A13' => '* uid_rfid = UID kartu RFID siswa (kosongkan jika belum ada kartu)',
            'A14' => '* UID biasanya 8 karakter (contoh: A1B2C3D4)',
            'A15' => '',
            'A16' => '🟣 ORANG TUA (kolom L-O):',
            'A17' => '* nama_ortu diisi = akun orang tua otomatis dibuat',
            'A18' => '* hubungan_ortu: Ayah / Ibu / Wali',
            'A19' => '* password orang tua default = no_hp_ortu (jika kosong = NIS siswa)',
            'A20' => '* email_ortu dikosongkan = auto generate',
        ];

        foreach ($notes as $cell => $text) {
            $sheet->setCellValue($cell, $text);
        }

        $sheet->getStyle('A5')->getFont()->setBold(true);
        $sheet->getStyle('A12')->getFont()->setBold(true);
        $sheet->getStyle('A16')->getFont()->setBold(true);
        $sheet->getStyle('A6:A20')->applyFromArray([
            'font' => ['italic' => true, 'color' => ['rgb' => '475569'], 'size' => 9],
        ]);

        // Daftar kelas valid di kolom P
        $sheet->setCellValue('P1', 'Daftar Kelas Valid:');
        $sheet->getStyle('P1')->getFont()->setBold(true)->setColor(
            (new \PhpOffice\PhpSpreadsheet\Style\Color('1D4ED8'))
        );

        $kelas = Kelas::where('tahun_akademik_id', $this->tahunAkademikId)
            ->where('is_active', true)->orderBy('nama')->pluck('nama');

        foreach ($kelas as $idx => $k) {
            $sheet->setCellValue('P' . ($idx + 2), $k);
        }

        return [];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 12, 'B' => 14, 'C' => 25, 'D' => 14,
            'E' => 14, 'F' => 14, 'G' => 28, 'H' => 12,
            'I' => 15, 'J' => 25, 'K' => 14,
            'L' => 15, 'M' => 22, 'N' => 12, 'O' => 25,
        ];
    }
}