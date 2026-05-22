<?php

namespace App\Exports;

use App\Models\AbsensiSiswa;
use App\Models\Siswa;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class RekapAbsensiExport implements FromCollection, WithHeadings, WithTitle, WithStyles, ShouldAutoSize
{
    public function __construct(
        private int  $kelasId,
        private int  $bulan,
        private int  $tahun,
        private ?int $tahunAkademikId = null,
    ) {}

    public function collection()
    {
        $siswaDiKelas = Siswa::where('kelas_id', $this->kelasId)
            ->where('status', 'aktif')
            ->orderBy('nama_lengkap')
            ->get();

        $absensi = AbsensiSiswa::where('kelas_id', $this->kelasId)
            ->whereMonth('tanggal', $this->bulan)
            ->whereYear('tanggal', $this->tahun)
            ->when($this->tahunAkademikId, fn($q) => $q->where('tahun_akademik_id', $this->tahunAkademikId))
            ->get()
            ->groupBy('siswa_id');

        $no = 1;
        return $siswaDiKelas->map(function ($siswa) use (&$no, $absensi) {
            $records   = $absensi->get($siswa->id, collect());
            $hadir     = $records->where('status', 'hadir')->count();
            $terlambat = $records->where('status', 'terlambat')->count();
            $izin      = $records->where('status', 'izin')->count();
            $sakit     = $records->where('status', 'sakit')->count();
            $alfa      = $records->where('status', 'alfa')->count();
            $total     = $records->count();
            $pct       = $total > 0 ? round((($hadir + $terlambat) / $total) * 100, 1) : 0;

            return [
                'No'            => $no++,
                'NIS'           => $siswa->nis,
                'Nama Siswa'    => $siswa->nama_lengkap,
                'Hadir'         => $hadir,
                'Terlambat'     => $terlambat,
                'Izin'          => $izin,
                'Sakit'         => $sakit,
                'Alfa'          => $alfa,
                'Total Hari'    => $total,
                '% Kehadiran'   => $pct . '%',
                'Keterangan'    => $pct >= 90 ? 'Baik' : ($pct >= 75 ? 'Cukup' : 'Kurang'),
            ];
        });
    }

    public function headings(): array
    {
        return ['No','NIS','Nama Siswa','Hadir','Terlambat','Izin','Sakit','Alfa','Total Hari','% Kehadiran','Keterangan'];
    }

    public function title(): string
    {
        return 'Rekap Absensi';
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font'      => ['bold' => true, 'color' => ['argb' => 'FFFFFFFF']],
                'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => 'FF059669']],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
            ],
        ];
    }
}
