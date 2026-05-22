<?php

namespace App\Exports;

use App\Models\AbsensiSiswa;
use App\Models\Kelas;
use App\Models\TahunAkademik;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;

class AbsensiSiswaExport implements
    FromCollection,
    WithHeadings,
    WithTitle,
    WithStyles,
    ShouldAutoSize
{
    public function __construct(
        private int     $kelasId,
        private int     $bulan,
        private int     $tahun,
        private ?int    $tahunAkademikId = null,
    ) {}

    public function collection()
    {
        $records = AbsensiSiswa::with(['siswa', 'kelas'])
            ->where('kelas_id', $this->kelasId)
            ->whereMonth('tanggal', $this->bulan)
            ->whereYear('tanggal', $this->tahun)
            ->when($this->tahunAkademikId, fn($q) => $q->where('tahun_akademik_id', $this->tahunAkademikId))
            ->orderBy('tanggal')
            ->orderBy('siswa_id')
            ->get();

        $no = 1;
        return $records->map(fn($a) => [
            'No'          => $no++,
            'NIS'         => $a->siswa?->nis,
            'Nama Siswa'  => $a->siswa?->nama_lengkap,
            'Tanggal'     => $a->tanggal->format('d/m/Y'),
            'Hari'        => $a->tanggal->translatedFormat('l'),
            'Jam Masuk'   => $a->jam_masuk  ? substr($a->jam_masuk, 0, 5)  : '-',
            'Jam Keluar'  => $a->jam_keluar ? substr($a->jam_keluar, 0, 5) : '-',
            'Status'      => strtoupper($a->status_label),
            'Keterangan'  => $a->keterangan ?? '-',
        ]);
    }

    public function headings(): array
    {
        return ['No', 'NIS', 'Nama Siswa', 'Tanggal', 'Hari', 'Jam Masuk', 'Jam Keluar', 'Status', 'Keterangan'];
    }

    public function title(): string
    {
        $bulanNames = ['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
        return "Absensi {$bulanNames[$this->bulan]} {$this->tahun}";
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font'      => ['bold' => true, 'color' => ['argb' => 'FFFFFFFF']],
                'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => 'FF1D4ED8']],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
            ],
        ];
    }
}
