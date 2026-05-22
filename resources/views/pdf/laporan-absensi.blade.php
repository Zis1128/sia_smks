<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #1f2937; }

  .header { text-align: center; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 2px solid #1d4ed8; }
  .header .sekolah { font-size: 15px; font-weight: bold; color: #1d4ed8; }
  .header .alamat { font-size: 9px; color: #6b7280; margin-top: 2px; }
  .header .judul { font-size: 13px; font-weight: bold; margin-top: 8px; }
  .header .subjudul { font-size: 10px; color: #374151; margin-top: 3px; }

  .info-grid { display: table; width: 100%; margin-bottom: 16px; }
  .info-row  { display: table-row; }
  .info-label, .info-value { display: table-cell; padding: 2px 6px 2px 0; font-size: 10px; }
  .info-label { width: 120px; font-weight: bold; }

  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { background: #1d4ed8; color: white; padding: 6px 8px; text-align: center; font-size: 10px; }
  td { padding: 5px 8px; border-bottom: 1px solid #e5e7eb; font-size: 10px; }
  tr:nth-child(even) td { background: #f9fafb; }

  .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 9px; font-weight: bold; }
  .hadir     { background: #dcfce7; color: #15803d; }
  .terlambat { background: #fef3c7; color: #b45309; }
  .izin      { background: #dbeafe; color: #1d4ed8; }
  .sakit     { background: #ede9fe; color: #7c3aed; }
  .alfa      { background: #fee2e2; color: #dc2626; }

  .summary { margin-top: 16px; padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; }
  .summary-title { font-weight: bold; margin-bottom: 8px; font-size: 11px; }
  .summary-grid { display: table; width: 100%; }
  .summary-item { display: table-cell; text-align: center; padding: 6px; }
  .summary-val  { font-size: 18px; font-weight: bold; }
  .summary-lbl  { font-size: 9px; color: #6b7280; }

  .ttd { margin-top: 40px; text-align: right; }
  .ttd-inner { display: inline-block; text-align: center; min-width: 160px; }
  .ttd-space { height: 50px; }

  .footer { margin-top: 20px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 9px; color: #9ca3af; text-align: center; }
</style>
</head>
<body>

<div class="header">
  <div class="sekolah">{{ config('school.name', 'SMKS Islam YPI 2 Way Jepara') }}</div>
  <div class="alamat">{{ config('school.address', 'Way Jepara, Lampung Timur') }}</div>
  <div class="judul">LAPORAN ABSENSI {{ $tipe === 'rekap' ? 'REKAP BULANAN' : 'HARIAN' }} SISWA</div>
  <div class="subjudul">
    Kelas {{ $kelas->nama }} | {{ $namaJurusan }} |
    {{ $namaBulan }} {{ $tahun }} |
    {{ $tahunAkademik?->tahun }} Semester {{ $tahunAkademik?->semester }}
  </div>
</div>

@if($tipe === 'harian')
{{-- Tabel Harian --}}
<table>
  <thead>
    <tr>
      <th style="width:30px">No</th>
      <th style="width:60px">NIS</th>
      <th>Nama Siswa</th>
      <th style="width:70px">Tanggal</th>
      <th style="width:50px">Masuk</th>
      <th style="width:50px">Keluar</th>
      <th style="width:65px">Status</th>
    </tr>
  </thead>
  <tbody>
    @forelse($records as $i => $a)
    <tr>
      <td style="text-align:center">{{ $i + 1 }}</td>
      <td style="text-align:center">{{ $a->siswa?->nis }}</td>
      <td>{{ $a->siswa?->nama_lengkap }}</td>
      <td style="text-align:center">{{ $a->tanggal->format('d/m/Y') }}</td>
      <td style="text-align:center;font-family:monospace">{{ $a->jam_masuk ? substr($a->jam_masuk,0,5) : '-' }}</td>
      <td style="text-align:center;font-family:monospace">{{ $a->jam_keluar ? substr($a->jam_keluar,0,5) : '-' }}</td>
      <td style="text-align:center">
        <span class="badge {{ $a->status }}">{{ strtoupper($a->status_label) }}</span>
      </td>
    </tr>
    @empty
    <tr><td colspan="7" style="text-align:center;color:#9ca3af;padding:20px">Tidak ada data</td></tr>
    @endforelse
  </tbody>
</table>

@else
{{-- Tabel Rekap --}}
<table>
  <thead>
    <tr>
      <th style="width:30px">No</th>
      <th style="width:60px">NIS</th>
      <th>Nama Siswa</th>
      <th style="width:40px;background:#15803d">H</th>
      <th style="width:40px;background:#b45309">T</th>
      <th style="width:40px;background:#1d4ed8">I</th>
      <th style="width:40px;background:#7c3aed">S</th>
      <th style="width:40px;background:#dc2626">A</th>
      <th style="width:50px">Total</th>
      <th style="width:55px">%</th>
    </tr>
  </thead>
  <tbody>
    @foreach($records as $i => $row)
    @php
      $total = $row['hadir'] + $row['terlambat'] + $row['izin'] + $row['sakit'] + $row['alfa'];
      $pct   = $total > 0 ? round((($row['hadir'] + $row['terlambat']) / $total) * 100, 1) : 0;
      $color = $pct >= 90 ? '#15803d' : ($pct >= 75 ? '#b45309' : '#dc2626');
    @endphp
    <tr>
      <td style="text-align:center">{{ $i + 1 }}</td>
      <td style="text-align:center">{{ $row['nis'] }}</td>
      <td>{{ $row['nama'] }}</td>
      <td style="text-align:center;color:#15803d;font-weight:bold">{{ $row['hadir'] }}</td>
      <td style="text-align:center;color:#b45309;font-weight:bold">{{ $row['terlambat'] }}</td>
      <td style="text-align:center;color:#1d4ed8;font-weight:bold">{{ $row['izin'] }}</td>
      <td style="text-align:center;color:#7c3aed;font-weight:bold">{{ $row['sakit'] }}</td>
      <td style="text-align:center;color:#dc2626;font-weight:bold">{{ $row['alfa'] }}</td>
      <td style="text-align:center">{{ $total }}</td>
      <td style="text-align:center;font-weight:bold;color:{{ $color }}">{{ $pct }}%</td>
    </tr>
    @endforeach
  </tbody>
</table>

<div class="summary">
  <div class="summary-title">Keterangan: H=Hadir, T=Terlambat, I=Izin, S=Sakit, A=Alfa</div>
</div>
@endif

<div class="ttd">
  <div class="ttd-inner">
    <div>Way Jepara, {{ \Carbon\Carbon::now()->translatedFormat('d F Y') }}</div>
    <div style="margin-top:4px;font-size:10px">Wali Kelas,</div>
    <div class="ttd-space"></div>
    <div style="border-top:1px solid #374151;padding-top:4px;font-weight:bold">
      ________________________
    </div>
    <div style="font-size:9px;color:#6b7280">NIP. ____________________</div>
  </div>
</div>

<div class="footer">
  Dicetak pada {{ \Carbon\Carbon::now()->format('d/m/Y H:i') }} |
  SIA SMKS Islam YPI 2 Way Jepara
</div>

</body>
</html>
