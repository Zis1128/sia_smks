<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\Kelas;
use App\Models\ReminderLog;
use App\Models\Tagihan;
use App\Models\TahunAkademik;
use App\Services\TagihanReminderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReminderController extends Controller
{
    use WithPagination;

    public function __construct(private TagihanReminderService $service) {}

    public function index(Request $request): Response
    {
        $tahunAktif = TahunAkademik::getAktif();

        // Tagihan belum lunas per kelas untuk preview
        $kelasId    = $request->kelas_id;
        $tagihan    = collect();

        if ($kelasId) {
            $tagihan = Tagihan::with(['siswa', 'jenisPembayaran'])
                ->where('kelas_id', $kelasId)
                ->whereIn('status', ['belum_lunas', 'sebagian'])
                ->orderBy('jatuh_tempo')
                ->get()
                ->map(fn($t) => [
                    'id'           => $t->id,
                    'kode'         => $t->kode_tagihan,
                    'nama_siswa'   => $t->siswa?->nama_lengkap,
                    // ✅ Sesudah — fallback ke no_hp siswa jika no_hp_ortu kosong
                    'no_hp_ortu' => $t->siswa?->no_hp_ortu ?: $t->siswa?->no_hp,
                    'jenis'        => $t->jenisPembayaran?->nama,
                    'nama_bulan'   => $t->nama_bulan,
                    'sisa_format'  => $t->sisa_format,
                    'jatuh_tempo'  => $t->jatuh_tempo?->format('Y-m-d'),
                    'jatuh_tempo_label' => $t->jatuh_tempo?->translatedFormat('d M Y'),
                    'is_overdue'   => $t->is_overdue,
                    'sudah_kirim_hari_ini' => ReminderLog::where('tagihan_id', $t->id)
                        ->whereDate('created_at', today())->exists(),
                ]);
        }

        // Riwayat reminder
        $logs = ReminderLog::with(['siswa', 'tagihan.jenisPembayaran'])
            ->when($request->tipe, fn($q) => $q->where('tipe', $request->tipe))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Bendahara/Reminder/Index', [
            'tagihan'   => $tagihan,
            'kelas'     => Kelas::with('jurusan')
                ->where('tahun_akademik_id', $tahunAktif?->id ?? 0)
                ->orderBy('tingkat')->orderBy('nama')
                ->get(['id','nama'])
                ->map(fn($k) => ['id' => $k->id, 'nama' => $k->nama]),
            'logs'      => $this->formatPagination($logs),
            'filters'   => $request->only(['kelas_id', 'tipe']),
            'summary'   => [
                'total_hari'    => ReminderLog::whereDate('created_at', today())->count(),
                'total_minggu'  => ReminderLog::whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
                'belum_lunas'   => Tagihan::where('tahun_akademik_id', $tahunAktif?->id)->whereIn('status', ['belum_lunas', 'sebagian'])->count(),
                'overdue'       => Tagihan::where('tahun_akademik_id', $tahunAktif?->id)->whereIn('status', ['belum_lunas', 'sebagian'])->whereDate('jatuh_tempo', '<', today())->count(),
            ],
        ]);
    }

    public function sendManual(Request $request): RedirectResponse
    {
        $request->validate([
            'tagihan_ids'   => ['required', 'array', 'min:1'],
            'tagihan_ids.*' => ['exists:tagihan,id'],
        ]);

        $result = $this->service->sendManual($request->tagihan_ids);

        return back()->with('success',
            "Reminder terkirim: {$result['sent']} berhasil, {$result['failed']} gagal, {$result['skip']} dilewati."
        );
    }

    public function sendKelas(Request $request): RedirectResponse
    {
        $request->validate([
            'kelas_id' => ['required', 'exists:kelas,id'],
        ]);

        $result = $this->service->sendReminderKelas((int) $request->kelas_id);

        return back()->with('success',
            "Reminder kelas: {$result['sent']} berhasil, {$result['failed']} gagal, {$result['skip']} dilewati dari {$result['total']} tagihan."
        );
    }

    public function sendJatuhTempo(): RedirectResponse
    {
        $result = $this->service->sendReminderJatuhTempo();
        return back()->with('success',
            "Reminder H-3: {$result['sent']} pesan terkirim, {$result['skip']} dilewati."
        );
    }

    public function sendTerlambat(): RedirectResponse
    {
        $result = $this->service->sendReminderTerlambat();
        return back()->with('success',
            "Reminder terlambat: {$result['sent']} pesan terkirim, {$result['skip']} dilewati."
        );
    }
}
