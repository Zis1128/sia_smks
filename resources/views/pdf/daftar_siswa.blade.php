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
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8px;
        }

        th {
            background: #1e3a5f;
            color: #fff;
            padding: 4px 3px;
            text-align: center;
            border: 1px solid #1e3a5f;
            font-weight: bold;
        }

        td {
            padding: 3px;
            border: 1px solid #ddd;
            vertical-align: top;
        }

        tr:nth-child(even) {
            background: #f5f8ff;
        }

        td.nama {
            font-weight: 600;
        }

        .ortu-block {
            font-size: 7.5px;
            color: #555;
            margin-top: 1px;
        }

        .badge {
            display: inline-block;
            padding: 1px 5px;
            border-radius: 8px;
            font-size: 7px;
            font-weight: bold;
        }

        .badge-aktif {
            background: #dcfce7;
            color: #166534;
        }

        .badge-lulus {
            background: #dbeafe;
            color: #1e40af;
        }

        .badge-lain {
            background: #f3f4f6;
            color: #374151;
        }

        .footer {
            margin-top: 12px;
            font-size: 8.5px;
            color: #555;
        }

        .ttd {
            display: flex;
            justify-content: flex-end;
            margin-top: 20px;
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
            font-size: 9px;
            font-weight: bold;
            width: 160px;
        }
    </style>
</head>

<body>

    <div class="header">
        <div class="title">Daftar Data Siswa</div>
        <div class="sub">Tahun Pelajaran {{ $tahun }} &nbsp;·&nbsp; Dicetak: {{ $tanggal }}</div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width:22px">No</th>
                <th style="width:55px">NIS/NISN</th>
                <th style="width:110px; text-align:left">Nama Lengkap</th>
                <th style="width:25px">JK</th>
                <th style="width:90px">Tempat/Tgl Lahir</th>
                <th style="width:60px">Kelas</th>
                <th style="width:75px">Jurusan</th>
                <th style="width:70px">No HP</th>
                <th style="width:130px">Orang Tua</th>
                <th style="width:40px">Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($siswaList as $i => $s)
                <tr>
                    <td style="text-align:center">{{ $i + 1 }}</td>
                    <td>
                        <div>{{ $s->nis }}</div>
                        @if ($s->nisn)
                            <div style="color:#888; font-size:7px">{{ $s->nisn }}</div>
                        @endif
                    </td>
                    <td class="nama">{{ $s->nama_lengkap }}</td>
                    <td style="text-align:center">{{ $s->jenis_kelamin }}</td>
                    <td>
                        {{ $s->tempat_lahir ?? '-' }},
                        {{ $s->tanggal_lahir?->format('d/m/Y') ?? '-' }}
                    </td>
                    <td style="text-align:center">{{ $s->kelas?->nama ?? '—' }}</td>
                    <td>{{ $s->jurusan?->nama ?? '—' }}</td>
                    <td>{{ $s->no_hp ?? '—' }}</td>
                    <td>
                        @forelse($s->orangTua as $o)
                            <div>{{ $o->nama }} ({{ ucfirst($o->hubungan) }})</div>
                            @if ($o->no_hp_wa)
                                <div class="ortu-block">WA: {{ $o->no_hp_wa }}</div>
                            @endif
                        @empty
                            <span style="color:#999">—</span>
                        @endforelse
                        @if ($s->nama_ayah && $s->orangTua->isEmpty())
                            <div>{{ $s->nama_ayah }} (Ayah)</div>
                        @endif
                        @if ($s->nama_ibu && $s->orangTua->isEmpty())
                            <div>{{ $s->nama_ibu }} (Ibu)</div>
                            @if ($s->no_hp_ortu)
                                <div class="ortu-block">WA: {{ $s->no_hp_ortu }}</div>
                            @endif
                        @endif
                    </td>
                    <td style="text-align:center">
                        <span
                            class="badge {{ $s->status === 'aktif' ? 'badge-aktif' : ($s->status === 'lulus' ? 'badge-lulus' : 'badge-lain') }}">
                            {{ ucfirst($s->status) }}
                        </span>
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">Total: {{ count($siswaList) }} siswa</div>

    <div class="ttd">
        <div class="ttd-box">
            <div class="label">Kepala Sekolah,</div>
            <div class="name">_______________________</div>
        </div>
    </div>

</body>

</html>
