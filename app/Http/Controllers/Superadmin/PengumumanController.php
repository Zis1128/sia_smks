<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\Pengumuman;
use App\Models\User;
use App\Services\FonnteService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PengumumanController extends Controller
{
    use WithPagination;

    public function __construct(private FonnteService $fonnte) {}

    public function index(Request $request): Response
    {
        $data = Pengumuman::with('dibuatOleh')
            ->when($request->search, fn($q) =>
                $q->where('judul', 'like', "%{$request->search}%")
            )
            ->when($request->sasaran, fn($q) => $q->where('sasaran', $request->sasaran))
            ->when($request->prioritas, fn($q) => $q->where('prioritas', $request->prioritas))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Superadmin/Pengumuman/Index', [
            'data'    => $this->formatPagination($data),
            'filters' => $request->only(['search','sasaran','prioritas']),
            'summary' => [
                'total'     => Pengumuman::count(),
                'published' => Pengumuman::where('is_published', true)->count(),
                'mendesak'  => Pengumuman::where('prioritas','mendesak')->where('is_published',true)->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'judul'       => ['required', 'string', 'max:200'],
            'isi'         => ['required', 'string'],
            'sasaran'     => ['required', 'in:semua,siswa,guru,orang_tua,bendahara'],
            'prioritas'   => ['required', 'in:normal,penting,mendesak'],
            'is_published'=> ['boolean'],
            'kirim_wa'    => ['boolean'],
            'expired_at'  => ['nullable', 'date', 'after:today'],
        ]);

        DB::beginTransaction();
        try {
            $pengumuman = Pengumuman::create([
                'judul'        => $request->judul,
                'isi'          => $request->isi,
                'sasaran'      => $request->sasaran,
                'prioritas'    => $request->prioritas,
                'is_published' => $request->boolean('is_published'),
                'kirim_wa'     => $request->boolean('kirim_wa'),
                'expired_at'   => $request->expired_at,
                'published_at' => $request->boolean('is_published') ? now() : null,
                'dibuat_oleh'  => auth()->id(),
            ]);

            // Broadcast WA jika diminta
            if ($request->boolean('kirim_wa') && $request->boolean('is_published')) {
                $this->broadcastWa($pengumuman);
            }

            DB::commit();
            return back()->with('success', 'Pengumuman berhasil dibuat.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Gagal: ' . $e->getMessage());
        }
    }

    public function update(Request $request, Pengumuman $pengumuman): RedirectResponse
    {
        $request->validate([
            'judul'       => ['required', 'string', 'max:200'],
            'isi'         => ['required', 'string'],
            'sasaran'     => ['required', 'in:semua,siswa,guru,orang_tua,bendahara'],
            'prioritas'   => ['required', 'in:normal,penting,mendesak'],
            'is_published'=> ['boolean'],
            'kirim_wa'    => ['boolean'],
            'expired_at'  => ['nullable', 'date'],
        ]);

        $wasPublished   = $pengumuman->is_published;
        $nowPublished   = $request->boolean('is_published');

        $pengumuman->update([
            'judul'        => $request->judul,
            'isi'          => $request->isi,
            'sasaran'      => $request->sasaran,
            'prioritas'    => $request->prioritas,
            'is_published' => $nowPublished,
            'kirim_wa'     => $request->boolean('kirim_wa'),
            'expired_at'   => $request->expired_at,
            'published_at' => (!$wasPublished && $nowPublished) ? now() : $pengumuman->published_at,
        ]);

        return back()->with('success', 'Pengumuman berhasil diperbarui.');
    }

    public function destroy(Pengumuman $pengumuman): RedirectResponse
    {
        $pengumuman->delete();
        return back()->with('success', 'Pengumuman dihapus.');
    }

    public function publish(Pengumuman $pengumuman): RedirectResponse
    {
        $pengumuman->update([
            'is_published' => true,
            'published_at' => now(),
        ]);

        if ($pengumuman->kirim_wa) {
            $this->broadcastWa($pengumuman);
        }

        return back()->with('success', 'Pengumuman dipublikasikan.');
    }

    public function broadcast(Pengumuman $pengumuman): RedirectResponse
    {
        if (!$pengumuman->is_published) {
            return back()->with('error', 'Publikasikan pengumuman terlebih dahulu.');
        }
        $sent = $this->broadcastWa($pengumuman);
        return back()->with('success', "WA berhasil dikirim ke {$sent} nomor.");
    }

    private function broadcastWa(Pengumuman $pengumuman): int
    {
        $pesan = "📢 *PENGUMUMAN {$pengumuman->sasaran_label}*\n\n"
            . "*{$pengumuman->judul}*\n\n"
            . $pengumuman->isi . "\n\n"
            . "_SMKS Islam YPI 2 Way Jepara_";

        // Ambil nomor HP berdasarkan sasaran
        $numbers = $this->getTargetNumbers($pengumuman->sasaran);
        $sent    = 0;

        foreach ($numbers as $noHp) {
            $success = $this->fonnte->send($noHp, $pesan, 'info', null, null, 'Broadcast');
            if ($success) $sent++;
        }

        return $sent;
    }

    private function getTargetNumbers(string $sasaran): array
    {
        $numbers = [];

        if (in_array($sasaran, ['semua', 'siswa', 'orang_tua'])) {
            // No HP orang tua dari tabel siswa
            $phones = \App\Models\Siswa::where('status','aktif')
                ->whereNotNull('no_hp_ortu')->pluck('no_hp_ortu')->toArray();
            $numbers = array_merge($numbers, $phones);
        }

        if (in_array($sasaran, ['semua', 'guru'])) {
            $phones = \App\Models\Guru::where('status','aktif')
                ->whereNotNull('no_hp')->pluck('no_hp')->toArray();
            $numbers = array_merge($numbers, $phones);
        }

        return array_unique(array_filter($numbers));
    }
}
