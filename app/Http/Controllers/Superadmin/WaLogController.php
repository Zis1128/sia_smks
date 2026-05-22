<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\WaLog;
use App\Services\FonnteService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WaLogController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $logs = WaLog::when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->tipe,   fn($q) => $q->where('tipe', $request->tipe))
            ->when($request->search, fn($q) =>
                $q->where('no_hp', 'like', "%{$request->search}%")
                  ->orWhere('nama_penerima', 'like', "%{$request->search}%")
            )
            ->when($request->tanggal, fn($q) => $q->whereDate('created_at', $request->tanggal))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Superadmin/WaLog/Index', [
            'logs'    => $this->formatPagination($logs),
            'filters' => $request->only(['status', 'tipe', 'search', 'tanggal']),
            'summary' => [
                'total'   => WaLog::count(),
                'sent'    => WaLog::where('status', 'sent')->count(),
                'failed'  => WaLog::where('status', 'failed')->count(),
                'pending' => WaLog::where('status', 'pending')->count(),
                'today'   => WaLog::whereDate('created_at', today())->count(),
            ],
        ]);
    }

    public function resend(WaLog $waLog, FonnteService $fonnte): RedirectResponse
    {
        if ($waLog->status === 'sent') {
            return back()->with('error', 'Pesan sudah berhasil terkirim sebelumnya.');
        }

        $success = $fonnte->send(
            $waLog->no_hp,
            $waLog->pesan,
            $waLog->tipe,
            $waLog->reference_id,
            $waLog->reference_type,
            $waLog->nama_penerima,
        );

        return back()->with(
            $success ? 'success' : 'error',
            $success ? 'Pesan berhasil dikirim ulang.' : 'Gagal mengirim pesan.'
        );
    }

    public function testSend(Request $request, FonnteService $fonnte): RedirectResponse
    {
        $request->validate([
            'no_hp' => ['required', 'string'],
            'pesan' => ['required', 'string'],
        ]);

        $success = $fonnte->send(
            $request->no_hp,
            $request->pesan,
            'info',
            null, null,
            'Test'
        );

        return back()->with(
            $success ? 'success' : 'error',
            $success ? "Pesan test berhasil terkirim ke {$request->no_hp}." : 'Gagal kirim pesan test. Cek API key Fonnte.'
        );
    }

    public function destroy(WaLog $waLog): RedirectResponse
    {
        $waLog->delete();
        return back()->with('success', 'Log dihapus.');
    }

    public function clearOld(): RedirectResponse
    {
        $deleted = WaLog::where('status', 'sent')
            ->where('created_at', '<', now()->subDays(30))
            ->delete();

        return back()->with('success', "{$deleted} log lama berhasil dihapus.");
    }
}
