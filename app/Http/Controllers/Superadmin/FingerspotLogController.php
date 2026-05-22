<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Jobs\SyncFingerspotJob;
use App\Models\FingerspotDevice;
use App\Models\FingerspotLog;
use App\Services\AbsensiProcessorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FingerspotLogController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $logs = FingerspotLog::with('device')
            ->when($request->device_id, fn($q) => $q->where('device_id', $request->device_id))
            ->when($request->processed !== null && $request->processed !== '',
                fn($q) => $q->where('processed', $request->boolean('processed'))
            )
            ->when($request->tanggal, fn($q) => $q->whereDate('waktu', $request->tanggal))
            ->orderByDesc('waktu')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Superadmin/FingerspotLog/Index', [
            'logs'    => $this->formatPagination($logs),
            'devices' => FingerspotDevice::orderBy('nama_device')->get(['id', 'nama_device', 'device_sn']),
            'filters' => $request->only(['device_id', 'processed', 'tanggal']),
            'summary' => [
                'total'      => FingerspotLog::count(),
                'processed'  => FingerspotLog::where('processed', true)->count(),
                'unprocessed'=> FingerspotLog::where('processed', false)->count(),
                'today'      => FingerspotLog::whereDate('waktu', today())->count(),
            ],
        ]);
    }

    public function processAll(Request $request, AbsensiProcessorService $processor): RedirectResponse
    {
        $results   = $processor->processBatch(500);
        $total     = array_sum($results);
        return back()->with('success',
            "Berhasil proses {$total} log → Siswa: {$results['siswa']}, Guru: {$results['guru']}, Unknown: {$results['unknown']}"
        );
    }

    public function syncManual(Request $request): RedirectResponse
    {
        $devices = FingerspotDevice::where('is_active', true)
            ->whereNotNull('api_token')
            ->get();

        if ($devices->isEmpty()) {
            return back()->with('error', 'Tidak ada device aktif dengan API token.');
        }

        $startDate = now()->startOfDay()->format('Y-m-d H:i:s');
        $endDate   = now()->format('Y-m-d H:i:s');

        foreach ($devices as $device) {
            SyncFingerspotJob::dispatch($device->id, $startDate, $endDate);
        }

        return back()->with('success', "Sync dijadwalkan untuk {$devices->count()} device.");
    }
}
