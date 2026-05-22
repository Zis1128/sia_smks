<?php

namespace App\Exports;

use App\Models\Pembayaran;
use App\Models\TahunAkademik;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class LaporanKeuanganExport implements WithMultipleSheets
{
    public function __construct(private array $filters = []) {}

    public function sheets(): array
    {
        return [
            new RingkasanBulanSheet($this->filters),
            new DetailTransaksiSheet($this->filters),
            new RingkasanKelasSheet($this->filters),
        ];
    }
}

// ── Sheet 1: Ringkasan per Bulan ──────────────────────────────────────────────
class RingkasanBulanSheet implements FromCollection, WithHeadings, WithMapping, WithStyles, WithTitle, ShouldAutoSize
{
    public function __construct(private array $filters = []) {}

    public function title(): string { return 'Per Bulan'; }

    public function collection()
    {
        $tahun = $this->filters['tahun'] ?? now()->year;
        $namaBulan = ['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

        $data = Pembayaran::selectRaw('MONTH(tanggal_bayar) as bulan_num, SUM(jumlah) as total, COUNT(*) as count')
            ->where('status', 'verified')
            ->whereYear('tanggal_bayar', $tahun)
            ->groupBy(DB::raw('MONTH(tanggal_bayar)'))
            ->orderBy('bulan_num')
            ->get()
            ->keyBy('bulan_num');

        $rows = collect();
        for ($i = 1; $i <= 12; $i++) {
            $rows->push((object)[
                'bulan'  => $namaBulan[$i],
                'total'  => (float) ($data[$i]->total ?? 0),
                'count'  => (int)   ($data[$i]->count ?? 0),
            ]);
        }
        return $rows;
    }

    public function headings(): array
    {
        return ['Bulan', 'Jumlah Transaksi', 'Total Pemasukan (Rp)'];
    }

    public function map($row): array
    {
        return [$row->bulan, $row->count, $row->total];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font'      => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1d4ed8']],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
            ],
        ];
    }
}

// ── Sheet 2: Detail Transaksi ─────────────────────────────────────────────────
class DetailTransaksiSheet implements FromCollection, WithHeadings, WithMapping, WithStyles, WithTitle, ShouldAutoSize
{
    public function __construct(private array $filters = []) {}

    public function title(): string { return 'Detail Transaksi'; }

    public function collection()
    {
        $tahun = $this->filters['tahun'] ?? now()->year;
        return Pembayaran::with(['siswa.kelas', 'tagihan.jenisPembayaran'])
            ->where('status', 'verified')
            ->whereYear('tanggal_bayar', $tahun)
            ->orderBy('tanggal_bayar')
            ->get();
    }

    public function headings(): array
    {
        return ['No', 'Kode', 'Tanggal', 'NIS', 'Nama Siswa', 'Kelas', 'Jenis', 'Metode', 'Jumlah (Rp)'];
    }

    public function map($row): array
    {
        static $no = 0;
        $no++;
        return [
            $no,
            $row->kode_pembayaran,
            $row->tanggal_bayar->format('d/m/Y'),
            $row->siswa?->nis,
            $row->siswa?->nama_lengkap,
            $row->siswa?->kelas?->nama,
            $row->tagihan?->jenisPembayaran?->nama,
            $row->metode_label,
            $row->jumlah,
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '059669']],
            ],
        ];
    }
}

// ── Sheet 3: Ringkasan per Kelas ──────────────────────────────────────────────
class RingkasanKelasSheet implements FromCollection, WithHeadings, WithMapping, WithStyles, WithTitle, ShouldAutoSize
{
    public function __construct(private array $filters = []) {}

    public function title(): string { return 'Per Kelas'; }

    public function collection()
    {
        $tahun   = $this->filters['tahun'] ?? now()->year;
        $tahunId = $this->filters['tahun_akademik_id'] ?? TahunAkademik::getAktif()?->id;

        return Pembayaran::join('tagihan', 'pembayaran.tagihan_id', '=', 'tagihan.id')
            ->join('kelas', 'tagihan.kelas_id', '=', 'kelas.id')
            ->selectRaw('kelas.nama, SUM(pembayaran.jumlah) as total_bayar, COUNT(DISTINCT tagihan.siswa_id) as jml_siswa')
            ->where('pembayaran.status', 'verified')
            ->whereYear('pembayaran.tanggal_bayar', $tahun)
            ->when($tahunId, fn($q) => $q->where('tagihan.tahun_akademik_id', $tahunId))
            ->groupBy('kelas.nama')
            ->orderBy('kelas.nama')
            ->get();
    }

    public function headings(): array
    {
        return ['Kelas', 'Jumlah Siswa Bayar', 'Total Pemasukan (Rp)'];
    }

    public function map($row): array
    {
        return [$row->nama, $row->jml_siswa, $row->total_bayar];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'd97706']],
            ],
        ];
    }
}
