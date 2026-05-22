<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: Arial, sans-serif;
            font-size: 10px;
            color: #1a1a1a;
            background: white;
        }

        /* ── Header ── */
        .header {
            text-align: center;
            border-bottom: 3px double #1e3a5f;
            padding-bottom: 10px;
            margin-bottom: 12px;
        }

        .header .school-name {
            font-size: 14px;
            font-weight: bold;
            color: #1e3a5f;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .header .doc-title {
            font-size: 12px;
            font-weight: bold;
            margin-top: 4px;
            text-transform: uppercase;
        }

        .header .doc-subtitle {
            font-size: 10px;
            color: #555;
            margin-top: 2px;
        }

        /* ── Info Kelas ── */
        .info-table {
            width: 100%;
            margin-bottom: 12px;
            border-collapse: collapse;
        }

        .info-table td {
            padding: 2px 6px;
            font-size: 10px;
        }

        .info-table td:first-child {
            width: 120px;
            font-weight: bold;
            color: #333;
        }

        .info-table td:nth-child(2) {
            width: 10px;
        }

        /* ── Tabel Leger ── */
        .leger-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8.5px;
        }

        .leger-table th {
            background-color: #1e3a5f;
            color: white;
            padding: 5px 3px;
            text-align: center;
            border: 1px solid #1e3a5f;
            font-weight: bold;
        }

        .leger-table th.mapel-header {
            font-size: 7.5px;
            max-width: 45px;
            word-wrap: break-word;
        }

        .leger-table td {
            padding: 4px 3px;
            border: 1px solid #ddd;
            text-align: center;
            vertical-align: middle;
        }

        .leger-table td.nama-col {
            text-align: left;
            padding-left: 5px;
            max-width: 120px;
        }

        .leger-table tr:nth-child(even) {
            background-color: #f8faff;
        }

        .leger-table tr:hover {
            background-color: #eef4ff;
        }

        /* Predikat colors */
        .pred-a {
            background-color: #dcfce7;
            color: #166534;
            font-weight: bold;
        }

        .pred-b {
            background-color: #dbeafe;
            color: #1e40af;
            font-weight: bold;
        }

        .pred-c {
            background-color: #fef9c3;
            color: #854d0e;
            font-weight: bold;
        }

        .pred-d {
            background-color: #fee2e2;
            color: #991b1b;
            font-weight: bold;
        }

        /* Peringkat */
        .rank-1 {
            background-color: #fef9c3;
            color: #854d0e;
            font-weight: bold;
        }

        .rank-2 {
            background-color: #f1f5f9;
            color: #475569;
            font-weight: bold;
        }

        .rank-3 {
            background-color: #fff7ed;
            color: #9a3412;
            font-weight: bold;
        }

        /* ── Footer ── */
        .footer {
            margin-top: 20px;
            display: flex;
            justify-content: space-between;
        }

        .ttd-box {
            text-align: center;
            width: 180px;
        }

        .ttd-box .ttd-title {
            font-size: 10px;
            margin-bottom: 50px;
        }

        .ttd-box .ttd-name {
            border-top: 1px solid #333;
            padding-top: 4px;
            font-size: 10px;
            font-weight: bold;
        }

        .ttd-box .ttd-nip {
            font-size: 9px;
            color: #555;
        }

        /* Keterangan */
        .keterangan {
            margin-top: 12px;
            font-size: 9px;
            color: #555;
        }

        .keterangan span {
            display: inline-block;
            margin-right: 16px;
        }

        /* Legend mapel */
        .legend {
            margin-top: 10px;
            font-size: 8.5px;
            color: #555;
            border-top: 1px solid #ddd;
            padding-top: 6px;
        }

        .legend strong {
            color: #1e3a5f;
        }

        .page-break {
            page-break-after: always;
        }
    </style>
</head>

<body>

    {{-- ── Header ── --}}
    <div class="header">
        <div class="school-name">{{ $sekolah ?? 'SMKS Islam YPI 2 Way Jepara' }}</div>
        <div class="doc-title">Leger Nilai Siswa</div>
        <div class="doc-subtitle">
            Kelas {{ $kelas }} &nbsp;|&nbsp; Semester {{ $semester === 1 ? 'Ganjil' : 'Genap' }}
            &nbsp;|&nbsp; Tahun Pelajaran {{ $tahun }}
        </div>
    </div>

    {{-- ── Info Kelas ── --}}
    <table class="info-table">
        <tr>
            <td>Kelas</td>
            <td>:</td>
            <td>{{ $kelas }}</td>
            <td></td>
            <td>Wali Kelas</td>
            <td>:</td>
            <td>{{ $waliKelas }}</td>
        </tr>
        <tr>
            <td>Jurusan</td>
            <td>:</td>
            <td>{{ $jurusan }}</td>
            <td></td>
            <td>Tahun Pelajaran</td>
            <td>:</td>
            <td>{{ $tahun }}</td>
        </tr>
        <tr>
            <td>Semester</td>
            <td>:</td>
            <td>{{ $semester === 1 ? '1 (Ganjil)' : '2 (Genap)' }}</td>
            <td></td>
            <td>Tanggal Cetak</td>
            <td>:</td>
            <td>{{ $tanggalCetak }}</td>
        </tr>
    </table>

    {{-- ── Tabel Leger ── --}}
    <table class="leger-table">
        <thead>
            <tr>
                <th style="width:20px">No</th>
                <th style="width:110px; text-align:left; padding-left:5px">Nama Siswa</th>
                <th style="width:55px">NIS</th>
                @foreach ($mapelList as $mapel)
                    <th class="mapel-header" style="width:45px">{{ $mapel['kode'] }}</th>
                @endforeach
                <th style="width:40px">Rata<br>Rata</th>
                <th style="width:25px">Pred</th>
                <th style="width:25px">Pering<br>kat</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($leger as $idx => $siswa)
                <tr>
                    <td>{{ $idx + 1 }}</td>
                    <td class="nama-col">{{ $siswa['nama'] }}</td>
                    <td>{{ $siswa['nis'] }}</td>
                    @foreach ($mapelList as $mapel)
                        @php
                            $nilaiMapel = collect($siswa['mapel_nilai'])->firstWhere('mata_pelajaran_id', $mapel['id']);
                            $na = $nilaiMapel['nilai_akhir'] ?? null;
                            $pred = $nilaiMapel['predikat'] ?? null;
                        @endphp
                        <td class="{{ $pred ? 'pred-' . strtolower($pred) : '' }}">
                            {{ $na ?? '—' }}
                        </td>
                    @endforeach
                    <td style="font-weight:bold">
                        {{ $siswa['rata_rata'] ?? '—' }}
                    </td>
                    <td class="{{ $siswa['predikat'] ? 'pred-' . strtolower($siswa['predikat']) : '' }}">
                        {{ $siswa['predikat'] ?? '—' }}
                    </td>
                    <td
                        class="{{ $siswa['peringkat'] <= 3 && is_numeric($siswa['peringkat']) ? 'rank-' . $siswa['peringkat'] : '' }}">
                        {{ $siswa['peringkat'] !== 0 ? $siswa['peringkat'] : '—' }}
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    {{-- ── Keterangan Predikat ── --}}
    <div class="keterangan">
        <strong>Keterangan Predikat:</strong>
        <span class="pred-a" style="padding:1px 4px; border-radius:3px">A = Sangat Baik (90–100)</span>
        <span class="pred-b" style="padding:1px 4px; border-radius:3px">B = Baik (75–89)</span>
        <span class="pred-c" style="padding:1px 4px; border-radius:3px">C = Cukup (60–74)</span>
        <span class="pred-d" style="padding:1px 4px; border-radius:3px">D = Perlu Bimbingan (&lt;60)</span>
    </div>

    {{-- ── Keterangan Kode Mapel ── --}}
    <div class="legend">
        <strong>Keterangan Kode Mapel:</strong>
        @foreach ($mapelList as $m)
            <span>{{ $m['kode'] }} = {{ $m['nama'] }}</span>{{ !$loop->last ? ' &nbsp;|&nbsp; ' : '' }}
        @endforeach
    </div>

    {{-- ── Tanda Tangan ── --}}
    <div class="footer">
        <div class="ttd-box">
            <div class="ttd-title">Mengetahui,<br>Kepala Sekolah</div>
            <div class="ttd-name">{{ $kepalaSekolah ?? '___________________' }}</div>
            <div class="ttd-nip">NIP. {{ $nipKepala ?? '___________________' }}</div>
        </div>
        <div class="ttd-box">
            <div class="ttd-title">{{ $kota ?? 'Way Jepara' }}, {{ $tanggalCetak }}</div>
            <div class="ttd-title">Wali Kelas,</div>
            <div class="ttd-name">{{ $waliKelas }}</div>
            <div class="ttd-nip">NIP. {{ $nipWali ?? '___________________' }}</div>
        </div>
    </div>

</body>

</html>
