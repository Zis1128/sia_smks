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
            font-size: 9px;
            color: #1a1a1a;
        }

        .header {
            text-align: center;
            border-bottom: 2px solid #1e3a5f;
            padding-bottom: 8px;
            margin-bottom: 10px;
        }

        .header .title {
            font-size: 13px;
            font-weight: bold;
            color: #1e3a5f;
            text-transform: uppercase;
        }

        .header .sub {
            font-size: 10px;
            margin-top: 3px;
            color: #555;
        }

        .filter-info {
            display: flex;
            gap: 20px;
            margin-bottom: 8px;
            font-size: 8.5px;
            color: #555;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th {
            background: #1e3a5f;
            color: #fff;
            padding: 4px 3px;
            text-align: center;
            border: 1px solid #1e3a5f;
            font-size: 8px;
        }

        td {
            padding: 3px 4px;
            border: 1px solid #ddd;
            font-size: 8px;
            vertical-align: top;
        }

        tr:nth-child(even) {
            background: #f5f8ff;
        }

        .badge {
            display: inline-block;
            padding: 1px 6px;
            border-radius: 8px;
            font-size: 7px;
            font-weight: bold;
        }

        .b-green {
            background: #dcfce7;
            color: #166534;
        }

        .b-blue {
            background: #dbeafe;
            color: #1e40af;
        }

        .b-amber {
            background: #fef9c3;
            color: #854d0e;
        }

        .b-gray {
            background: #f3f4f6;
            color: #6b7280;
        }

        .footer {
            margin-top: 10px;
            font-size: 8px;
            color: #777;
        }

        .ttd {
            margin-top: 20px;
            display: flex;
            justify-content: flex-end;
        }

        .ttd-box {
            text-align: center;
        }

        .ttd-box .label {
            font-size: 9px;
            margin-bottom: 45px;
        }

        .ttd-box .name {
            border-top: 1px solid #333;
            padding-top: 3px;
            font-weight: bold;
            font-size: 9px;
            width: 160px;
        }
    </style>
</head>

<body>

    <div class="header">
        <div class="title">Daftar Alumni</div>
        <div class="sub">Dicetak: {{ $tanggal }}</div>
    </div>

    <div class="filter-info">
        <span>Angkatan: <strong>{{ $filter['tahun'] }}</strong></span>
        <span>Jurusan: <strong>{{ $filter['jurusan'] }}</strong></span>
        <span>Status: <strong>{{ $filter['status'] }}</strong></span>
        <span>Total: <strong>{{ count($alumniList) }} alumni</strong></span>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width:20px">No</th>
                <th style="width:55px">NIS</th>
                <th style="width:115px; text-align:left">Nama Lengkap</th>
                <th style="width:70px">Jurusan</th>
                <th style="width:35px">Lulus</th>
                <th style="width:65px">No. Ijazah</th>
                <th style="width:50px">Status</th>
                <th style="width:100px">Instansi/Kampus</th>
                <th style="width:80px">Bidang/Posisi</th>
                <th style="width:60px">Kota</th>
                <th style="width:65px">Kontak</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($alumniList as $i => $a)
                <tr>
                    <td style="text-align:center">{{ $i + 1 }}</td>
                    <td>{{ $a->siswa?->nis ?? '-' }}</td>
                    <td style="font-weight:600">{{ $a->siswa?->nama_lengkap ?? '-' }}</td>
                    <td>{{ $a->jurusan?->kode ?? '-' }}</td>
                    <td style="text-align:center">{{ $a->tahun_lulus }}</td>
                    <td>{{ $a->nomor_ijazah ?? '—' }}</td>
                    <td style="text-align:center">
                        @php
                            $cls = match ($a->status) {
                                'bekerja' => 'b-green',
                                'kuliah' => 'b-blue',
                                'wirausaha' => 'b-amber',
                                default => 'b-gray',
                            };
                            $lbl = match ($a->status) {
                                'bekerja' => 'Bekerja',
                                'kuliah' => 'Kuliah',
                                'wirausaha' => 'Wirausaha',
                                default => 'Tdk Diket.',
                            };
                        @endphp
                        <span class="badge {{ $cls }}">{{ $lbl }}</span>
                    </td>
                    <td>{{ $a->nama_instansi ?? '—' }}</td>
                    <td>{{ $a->bidang ?? '—' }}</td>
                    <td>{{ $a->kota ?? '—' }}</td>
                    <td>{{ $a->kontak_terkini ?? '—' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">Total alumni: {{ count($alumniList) }}</div>

    <div class="ttd">
        <div class="ttd-box">
            <div class="label">Kepala Sekolah,</div>
            <div class="name">_______________________</div>
        </div>
    </div>
</body>

</html>
