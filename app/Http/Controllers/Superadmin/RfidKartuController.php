<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Http\Requests\RfidKartuRequest;
use App\Services\FingerspotService;
use App\Models\RfidKartu;
use App\Models\Siswa;
use App\Models\Guru;
use App\Models\User;
use App\Models\FingerspotDevice; 
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RfidKartuController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
    {
        $kartu = RfidKartu::with('user.siswa', 'user.guru')
            ->when($request->search, fn($q) =>
                $q->where('uid', 'like', "%{$request->search}%")
                  ->orWhereHas('user', fn($u) =>
                    $u->where('name', 'like', "%{$request->search}%")
                  )
            )
            ->when($request->user_type, fn($q) =>
                $q->where('user_type', $request->user_type)
            )
            ->when($request->status, fn($q) =>
                $q->where('status', $request->status)
            )
            ->latest()
            ->paginate(15)
            ->withQueryString();

        // Daftar pengguna yang belum punya kartu aktif
        $siswaList = User::role('siswa')
            ->whereDoesntHave('rfidKartu', fn($q) => $q->where('status', 'aktif'))
            ->orderBy('name')
            ->get(['id', 'name']);

        $guruList = User::role(['guru', 'wali_kelas', 'waka_kurikulum', 'bendahara'])
            ->whereDoesntHave('rfidKartu', fn($q) => $q->where('status', 'aktif'))
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Superadmin/RfidKartu/Index', [
            'kartu'     => $this->formatPagination($kartu),
            'siswaList' => $siswaList,
            'guruList'  => $guruList,
            'filters'   => $request->only(['search', 'user_type', 'status']),
            'summary'   => [
                'total'    => RfidKartu::count(),
                'aktif'    => RfidKartu::where('status', 'aktif')->count(),
                'nonaktif' => RfidKartu::where('status', 'nonaktif')->count(),
                'hilang'   => RfidKartu::where('status', 'hilang')->count(),
                'siswa'    => RfidKartu::where('user_type', 'siswa')->where('status', 'aktif')->count(),
                'guru'     => RfidKartu::where('user_type', 'guru')->where('status', 'aktif')->count(),
            ],
            'devices' => FingerspotDevice::where('is_active', true)
    ->get(['id', 'nama_device', 'device_sn'])  // ← sesuai kolom
    ->map(fn($d) => [
        'id'    => $d->id,
        'label' => $d->nama_device,   // ← bukan 'nama'
        'sn'    => $d->device_sn,     // ← bukan 'serial_number'
    ]),
        ]);
    }

    public function __construct(private FingerspotService $fingerspot) {}

    // Tambah method baru
public function pollDevice(Request $request): \Illuminate\Http\JsonResponse
{
    $request->validate([
        'device_sn' => ['required', 'string'],
        'since'     => ['required', 'string'],
    ]);

    $device = FingerspotDevice::where('device_sn', $request->device_sn)
        ->where('is_active', true)
        ->first();

    if (!$device) {
        return response()->json(['uid' => null, 'found' => false]);
    }

    // Format since dari ISO ke Y-m-d H:i:s
    $since = \Carbon\Carbon::parse($request->since)
        ->format('Y-m-d H:i:s');

    $uid = $this->fingerspot->pollNewCard($device, $since);

    return response()->json([
        'uid'   => $uid ? strtoupper($uid) : null,
        'found' => $uid !== null,
    ]);
}

    public function store(RfidKartuRequest $request): RedirectResponse
    {
        // Nonaktifkan kartu lama milik user yang sama
        RfidKartu::where('user_id', $request->user_id)
            ->where('status', 'aktif')
            ->update(['status' => 'nonaktif']);

        // Sync uid ke tabel siswa/guru
        $this->syncUidToProfile($request->user_type, $request->user_id, $request->uid);

        RfidKartu::create($request->validated());

        return back()->with('success', 'Kartu RFID berhasil didaftarkan.');
    }

    public function update(RfidKartuRequest $request, RfidKartu $rfid): RedirectResponse
{
    if ($rfid->uid !== $request->uid) {
        $this->syncUidToProfile($request->user_type, $request->user_id, $request->uid);
    }

    $rfid->update($request->validated());

    return back()->with('success', 'Kartu RFID berhasil diperbarui.');
}

public function destroy(RfidKartu $rfid): RedirectResponse
{
    if ($rfid->user_type && $rfid->user_id) {
        $this->syncUidToProfile($rfid->user_type, $rfid->user_id, null);
    }

    $rfid->delete();

    return redirect('/superadmin/rfid')->with('success', 'Kartu RFID berhasil dihapus.');
}

   public function laporKehilangan(RfidKartu $rfid): RedirectResponse
{
    $rfid->update(['status' => 'hilang']);

    if ($rfid->user_type && $rfid->user_id) {
        $this->syncUidToProfile($rfid->user_type, $rfid->user_id, null);
    }

    return back()->with('success', 'Kartu dilaporkan hilang.');
}

    private function syncUidToProfile(string $userType, int $userId, ?string $uid): void
{
    if ($userType === 'siswa') {
        Siswa::where('user_id', $userId)->update(['rfid_uid' => $uid]);
    } elseif ($userType === 'guru') {
        Guru::where('user_id', $userId)->update(['rfid_uid' => $uid]);
    }
    // Jika user_type lain, skip saja
}
}
