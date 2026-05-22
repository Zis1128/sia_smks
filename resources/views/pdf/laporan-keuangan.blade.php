<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #1f2937; }

  .header { text-align: center; padding: 16px 0 12px; border-bottom: 2px solid #1d4ed8; margin-bottom: 16px; }
  .header h1 { font-size: 15px; font-weight: bold; color: #1d4ed8; }
  .header p  { font-size: 10px; color: #6b7280; margin-top: 2px; }

  .info-box { display: flex; justify-content: space-between; margin-bottom: 16px; }
  .info-item { font-size: 10px; color: #374151; }
  .info-item span { font-weight: bold; }

  .summary-grid { display: flex; gap: 8px; margin-bottom: 16px; }
  .summary-card { flex: 1; background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 6px; padding: 8px; text-align: center; }
  .summary-card .val { font-size: 13px; font-weight: bold; color: #0369a1; }
  .summary-card .lbl { font-size: 9px; color: #6b7280; margin-top: 2px; }

  h2 { font-size: 12px; font-weight: bold; color: #1e40af; margin: 14px 0 6px; border-left: 3px solid #1d4ed8; padding-left: 6px; }

  table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
  table th { background: #1d4ed8; color: white; padding: 6px 8px; text-align: left; font-size: 10px; }
  table td { padding: 5px 8px; font-size: 10px; border-bottom: 1px solid #e5e7eb; }
  table tr:nth-child(even) td { background: #f8fafc; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .font-bold { font-weight: bold; }
  .total-row td { background: #dbeafe !important; font-weight: bold; color: #1e40af; }

  .footer { margin-top: 20px; border-top: 1px solid #e5e7eb; padding-top: 10px; display: flex; justify-content: space-between; font-size: 9px; color: #9ca3af; }

  .progress-bar { background: #e5e7eb; border-radius: 4px; height: 6px; width: 100%; }
  .progress-fill { background: #1d4ed8; border-radius: 4px; height: 6px; }
</style>
</head>
<body>

{{-- Header --}}
<div class="header">
  <h1>{{ $sekolah }}</h1>
  <p>LAPORAN KEUANGAN PEMBAYARAN SISWA — TAHUN {{ $tahun }}</p>
</div>

{{-- Info --}}
<div class="info-box">
  <div class="info-item">Tahun Ajaran: <span>{{ $tahun }}</span></div>
  <div class="info-item">Tanggal Cetak: <span>{{ $tanggalCetak }}</span></div>
</div>

{{-- Summary --}}
<div class="summary-grid">
  <div class="summary-card">
    <div class="val">Rp {{ number_format($totalTahun, 0, ',', '.') }}</div>
    <div class="lbl">Total Pemasukan {{ $tahun }}</div>
  </div>
  <div class="summary-card">
    <div class="val">{{ collect($bulanData)->sum('count') }}</div>
    <div class="lbl">Total Transaksi</div>
  </div>
  <div class="summary-card">
    <div class="val">{{ collect($bulanData)->filter(fn($b) => $b['total'] > 0)->count() }}</div>
    <div class="lbl">Bulan Aktif</div>
  </div>
</div>

{{-- Tabel Per Bulan --}}
<h2>Pemasukan per Bulan</h2>
<table>
  <thead>
    <tr>
      <th>Bulan</th>
      <th class="text-right">Transaksi</th>
      <th class="text-right">Total Pemasukan</th>
      <th>Progress</th>
    </tr>
  </thead>
  <tbody>
    @php $maxBulan = collect($bulanData)->max('total') ?: 1; @endphp
    @foreach($bulanData as $b)
    <tr>
      <td>{{ $b['nama'] }}</td>
      <td class="text-right">{{ $b['count'] }}</td>
      <td class="text-right font-bold">Rp {{ number_format($b['total'], 0, ',', '.') }}</td>
      <td style="width:120px;">
        <div class="progress-bar">
          <div class="progress-fill" style="width:{{ $b['total'] > 0 ? round(($b['total']/$maxBulan)*100) : 0 }}%"></div>
        </div>
      </td>
    </tr>
    @endforeach
    <tr class="total-row">
      <td class="font-bold">TOTAL</td>
      <td class="text-right">{{ collect($bulanData)->sum('count') }}</td>
      <td class="text-right">Rp {{ number_format($totalTahun, 0, ',', '.') }}</td>
      <td></td>
    </tr>
  </tbody>
</table>

{{-- Tabel Per Kelas --}}
<h2>Pemasukan per Kelas</h2>
<table>
  <thead>
    <tr>
      <th>Kelas</th>
      <th class="text-right">Total Pemasukan</th>
    </tr>
  </thead>
  <tbody>
    @foreach($perKelas as $k)
    <tr>
      <td>{{ $k->nama }}</td>
      <td class="text-right">Rp {{ number_format($k->total_bayar, 0, ',', '.') }}</td>
    </tr>
    @endforeach
    <tr class="total-row">
      <td class="font-bold">TOTAL</td>
      <td class="text-right">Rp {{ number_format($perKelas->sum('total_bayar'), 0, ',', '.') }}</td>
    </tr>
  </tbody>
</table>

<div class="footer">
  <span>{{ $sekolah }} — Laporan Keuangan {{ $tahun }}</span>
  <span>Dicetak: {{ $tanggalCetak }}</span>
</div>

</body>
</html>
