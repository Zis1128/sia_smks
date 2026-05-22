<?php

namespace App\Http\Controllers\Superadmin;

use App\Exports\SiswaTemplateExport;
use App\Http\Controllers\Controller;
use App\Imports\SiswaImport;
use App\Models\TahunAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;

class ImportSiswaController extends Controller
{
    public function index(): Response
    {
        $tahunAkademik = TahunAkademik::orderByDesc('tahun')->get(['id','tahun','semester']);
        $tahunAktif    = TahunAkademik::getAktif();

        return Inertia::render('Superadmin/ImportSiswa/Index', [
            'tahunAkademik' => $tahunAkademik,
            'tahunAktifId'  => $tahunAktif?->id,
        ]);
    }

    public function download(Request $request)
    {
        $tahunAktif = TahunAkademik::getAktif();
        $tahunId    = $request->tahun_akademik_id ?? $tahunAktif?->id;

        return Excel::download(
            new SiswaTemplateExport($tahunId),
            'template-import-siswa.xlsx'
        );
    }

    public function import(Request $request): RedirectResponse
{
    $request->validate([
        'file'              => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:5120'],
        'tahun_akademik_id' => ['required', 'exists:tahun_akademik,id'],
    ]);

    $import = new SiswaImport((int) $request->tahun_akademik_id);
    Excel::import($import, $request->file('file'));

    $summary = $import->getSummary();
    $skipped = count($import->skipped);
    $errors = count($import->importErrors);

    $message = "Import selesai: {$summary['siswa']} siswa";
    if ($summary['rfid']  > 0) $message .= ", {$summary['rfid']} kartu RFID";
    if ($summary['ortu']  > 0) $message .= ", {$summary['ortu']} akun orang tua";
    if ($skipped          > 0) $message .= ", {$skipped} dilewati";
    if ($errors           > 0) $message .= ", {$errors} error";

    session([
        'import_result' => [
            'imported' => $import->imported,
            'skipped'  => $import->skipped,
            'errors'   => $import->importErrors,
            'summary'  => $summary,
        ]
    ]);

    return back()->with('success', $message);
}

    public function result(): Response
    {
        $result = session('import_result', [
            'imported' => [],
            'skipped'  => [],
            'errors'   => [],
        ]);

        return Inertia::render('Superadmin/ImportSiswa/Result', [
            'result' => $result,
        ]);
    }
}
