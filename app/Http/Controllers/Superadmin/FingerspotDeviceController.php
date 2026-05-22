<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\FingerspotDevice;
use App\Models\FingerspotLog;
use App\Services\FingerspotService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FingerspotDeviceController extends Controller
{
    public function __construct(private FingerspotService $service) {}

    public function index(): Response
    {
        $devices = FingerspotDevice::withCount([
            'logs',
            'logs as unprocessed_logs_count' => fn($q) => $q->where('processed', false),
            'logs as logs_today_count'        => fn($q) => $q->whereDate('waktu', today()),
        ])->orderBy('nama_device')->get();

        return Inertia::render('Superadmin/FingerspotDevice/Index', [
            'devices' => $devices->map(fn($d) => [
                'id'                      => $d->id,
                'nama_device'             => $d->nama_device,
                'device_sn'               => $d->device_sn,
                'model'                   => $d->model,
                'lokasi'                  => $d->lokasi,
                'ip_address'              => $d->ip_address,
                'api_token'               => $d->masked_token,
                'has_token'               => !empty($d->api_token),
                'status'                  => $d->status,
                'status_color'            => $d->status_color,
                'last_sync_at'            => $d->last_sync_at?->format('Y-m-d H:i:s'),
                'last_sync_label'         => $d->last_sync_label,
                'total_log'               => $d->total_log,
                'logs_count'              => $d->logs_count,
                'unprocessed_logs_count'  => $d->unprocessed_logs_count,
                'logs_today_count'        => $d->logs_today_count,
                'keterangan'              => $d->keterangan,
                'is_active'               => $d->is_active,
            ]),
            'summary' => [
                'total'    => FingerspotDevice::count(),
                'online'   => FingerspotDevice::where('status', 'online')->count(),
                'offline'  => FingerspotDevice::where('status', 'offline')->count(),
                'log_hari' => FingerspotLog::whereDate('waktu', today())->count(),
                'unproses' => FingerspotLog::where('processed', false)->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'nama_device' => ['required', 'string', 'max:100'],
            'device_sn'   => ['required', 'string', 'max:50', 'unique:fingerspot_device,device_sn'],
            'model'       => ['nullable', 'string', 'max:50'],
            'lokasi'      => ['nullable', 'string', 'max:100'],
            'ip_address'  => ['nullable', 'ip'],
            'api_token'   => ['nullable', 'string', 'max:255'],
            'keterangan'  => ['nullable', 'string', 'max:255'],
        ], [
            'device_sn.unique' => 'Serial Number sudah terdaftar.',
            'ip_address.ip'    => 'Format IP Address tidak valid.',
        ]);

        FingerspotDevice::create($request->only([
            'nama_device', 'device_sn', 'model', 'lokasi',
            'ip_address', 'api_token', 'keterangan',
        ]));

        return back()->with('success', 'Device Fingerspot berhasil didaftarkan.');
    }

    public function update(Request $request, FingerspotDevice $device): RedirectResponse
    {
        $request->validate([
            'nama_device' => ['required', 'string', 'max:100'],
            'device_sn'   => ['required', 'string', 'max:50', "unique:fingerspot_device,device_sn,{$device->id}"],
            'model'       => ['nullable', 'string', 'max:50'],
            'lokasi'      => ['nullable', 'string', 'max:100'],
            'ip_address'  => ['nullable', 'ip'],
            'api_token'   => ['nullable', 'string', 'max:255'],
            'keterangan'  => ['nullable', 'string', 'max:255'],
        ]);

        $data = $request->only(['nama_device', 'device_sn', 'model', 'lokasi', 'ip_address', 'keterangan']);

        // Hanya update token jika diisi (tidak kosong)
        if ($request->filled('api_token')) {
            $data['api_token'] = $request->api_token;
        }

        $device->update($data);

        return back()->with('success', 'Device berhasil diperbarui.');
    }

    public function destroy(FingerspotDevice $device): RedirectResponse
    {
        $device->delete();
        return back()->with('success', 'Device berhasil dihapus.');
    }

    public function toggleActive(FingerspotDevice $device): RedirectResponse
    {
        $device->update(['is_active' => !$device->is_active]);
        $status = $device->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "Device {$device->nama_device} berhasil {$status}.");
    }

    public function pingDevice(FingerspotDevice $device): RedirectResponse
    {
        $result = $this->service->checkConnection($device);
        $msg    = $result['status'] === 'online'
            ? "Device {$device->nama_device} online ✓"
            : "Device {$device->nama_device} tidak dapat dijangkau: {$result['message']}";

        return back()->with($result['status'] === 'online' ? 'success' : 'error', $msg);
    }

    public function syncNow(FingerspotDevice $device): RedirectResponse
    {
        if (!$device->api_token) {
            return back()->with('error', 'API Token belum dikonfigurasi.');
        }

        $result = $this->service->fetchLogs($device);

        if (!$result['success']) {
            return back()->with('error', 'Gagal fetch log: ' . ($result['message'] ?? 'Unknown error'));
        }

        $saved = $this->service->saveLogs($device, $result['logs']);

        return back()->with('success', "Sync berhasil. {$saved} log baru disimpan dari {$result['total']} total log.");
    }

    /**
     * Push semua user yang punya RFID ke device ini
     */
    public function pushUsers(FingerspotDevice $device): RedirectResponse
    {
        if (!$device->api_token) {
            return back()->with('error', 'API Token belum dikonfigurasi.');
        }

        // Kumpulkan semua user yang punya RFID
        $users = [];

        $siswa = \App\Models\Siswa::whereNotNull('rfid_uid')->where('status', 'aktif')->get();
        foreach ($siswa as $s) {
            $users[] = ['pin' => $s->rfid_uid, 'name' => $s->nama_lengkap, 'rfid' => $s->rfid_uid];
        }

        $guru = \App\Models\Guru::whereNotNull('rfid_uid')->where('status', 'aktif')->get();
        foreach ($guru as $g) {
            $users[] = ['pin' => $g->rfid_uid, 'name' => $g->nama_lengkap, 'rfid' => $g->rfid_uid];
        }

        if (empty($users)) {
            return back()->with('error', 'Tidak ada user yang memiliki UID RFID terdaftar.');
        }

        $berhasil = 0;
        $gagal    = 0;

        foreach ($users as $user) {
            $result = $this->service->pushUserToDevice($device, $user);
            $result['success'] ? $berhasil++ : $gagal++;
            usleep(200000); // 200ms jeda
        }

        return back()->with('success',
            "Sync user ke {$device->nama_device}: {$berhasil} berhasil, {$gagal} gagal dari " . count($users) . " total user."
        );
    }

    /**
     * Push semua user ke semua device sekaligus
     */
    public function pushUsersAll(): RedirectResponse
    {
        $result = $this->service->pushAllUsersToAllDevices();

        if (!$result['success']) {
            return back()->with('error', $result['message']);
        }

        return back()->with('success',
            "Sync ke semua device: {$result['berhasil']} berhasil, {$result['gagal']} gagal dari {$result['total']} user."
        );
    }
}