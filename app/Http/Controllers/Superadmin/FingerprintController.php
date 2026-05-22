<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\FingerspotDevice;
use App\Models\Guru;
use App\Models\Siswa;
use App\Services\FingerspotService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FingerprintController extends Controller
{
    public function __construct(private FingerspotService $service) {}

    public function index(): Response
    {
        $devices = FingerspotDevice::where('is_active', true)
            ->orderBy('nama_device')
            ->get(['id', 'nama_device', 'device_sn', 'status', 'is_active']);

        // Semua device termasuk nonaktif untuk list
        $allDevices = FingerspotDevice::orderBy('nama_device')
            ->get(['id', 'nama_device', 'device_sn', 'status', 'is_active'])
            ->map(fn($d) => [
                'id'          => $d->id,
                'nama_device' => $d->nama_device,
                'device_sn'   => $d->device_sn,
                'status'      => $d->status,
                'is_active'   => $d->is_active,
            ]);

        // Siswa
        $siswaList = Siswa::with('kelas')
            ->where('status', 'aktif')
            ->orderBy('nama_lengkap')
            ->get()
            ->map(fn($s) => [
                'id'            => $s->id,
                'nama'          => $s->nama_lengkap,
                'nis_nip'       => $s->nis,
                'device_pin'    => $s->device_pin,
                'rfid_uid'      => $s->rfid_uid,
                'tipe'          => 'siswa',
                'kelas_jabatan' => $s->kelas?->nama,
            ]);

        // Guru
        $guruList = Guru::where('status', 'aktif')
            ->orderBy('nama_lengkap')
            ->get()
            ->map(fn($g) => [
                'id'            => $g->id,
                'nama'          => $g->nama_lengkap,
                'nis_nip'       => $g->nip ?? '-',
                'device_pin'    => $g->device_pin,
                'rfid_uid'      => $g->rfid_uid,
                'tipe'          => 'guru',
                'kelas_jabatan' => $g->jabatan,
            ]);

        return Inertia::render('Superadmin/Fingerprint/Index', [
            'devices' => $allDevices,
            'siswa'   => $siswaList,
            'guru'    => $guruList,
            'summary' => [
                'total_siswa'  => $siswaList->count(),
                'total_guru'   => $guruList->count(),
                'siswa_pin'    => $siswaList->whereNotNull('device_pin')->count(),
                'guru_pin'     => $guruList->whereNotNull('device_pin')->count(),
                'siswa_no_pin' => $siswaList->whereNull('device_pin')->count(),
                'guru_no_pin'  => $guruList->whereNull('device_pin')->count(),
            ],
        ]);
    }

    /**
     * Push satu user ke device
     */
    public function pushUser(Request $request): RedirectResponse
    {
        $request->validate([
            'user_id'   => ['required', 'integer'],
            'tipe'      => ['required', 'in:siswa,guru'],
            'device_id' => ['required', 'exists:fingerspot_device,id'],
        ]);

        $device = FingerspotDevice::findOrFail($request->device_id);

        if (!$device->api_token) {
            return back()->with('error', 'API Token device belum dikonfigurasi.');
        }

        if ($request->tipe === 'siswa') {
            $user = Siswa::findOrFail($request->user_id);
            if (!$user->device_pin) {
                return back()->with('error', 'Siswa belum memiliki Device PIN (NIS kosong).');
            }
            $userData = [
                'pin'  => $user->device_pin,
                'name' => $user->nama_lengkap,
                'rfid' => $user->rfid_uid ?? '',
            ];
        } else {
            $user = Guru::findOrFail($request->user_id);
            if (!$user->device_pin) {
                return back()->with('error', 'Guru belum memiliki Device PIN (NIP kosong).');
            }
            $userData = [
                'pin'  => $user->device_pin,
                'name' => $user->nama_lengkap,
                'rfid' => $user->rfid_uid ?? '',
            ];
        }

        $result = $this->service->pushUserToDevice($device, $userData);

        if (!$result['success']) {
            return back()->with('error', "Gagal push {$user->nama_lengkap}: " . ($result['message'] ?? 'Unknown error'));
        }

        return back()->with('success',
            "{$user->nama_lengkap} berhasil didaftarkan ke {$device->nama_device}. " .
            "Minta user scan jari di mesin."
        );
    }

    /**
     * Push semua user ke satu device
     */
    public function pushAll(Request $request): RedirectResponse
    {
        $request->validate([
            'device_id' => ['required', 'exists:fingerspot_device,id'],
            'tipe'      => ['required', 'in:siswa,guru'],
        ]);

        $device = FingerspotDevice::findOrFail($request->device_id);

        if (!$device->api_token) {
            return back()->with('error', 'API Token device belum dikonfigurasi.');
        }

        $berhasil = 0;
        $gagal    = 0;
        $skip     = 0;

        if ($request->tipe === 'siswa') {
            $users = Siswa::whereNotNull('device_pin')
                ->where('status', 'aktif')
                ->get();

            foreach ($users as $s) {
                $result = $this->service->pushUserToDevice($device, [
                    'pin'  => $s->device_pin,
                    'name' => $s->nama_lengkap,
                    'rfid' => $s->rfid_uid ?? '',
                ]);
                $result['success'] ? $berhasil++ : $gagal++;
                usleep(150000); // 150ms jeda
            }

            $skip = Siswa::whereNull('device_pin')->where('status', 'aktif')->count();
        } else {
            $users = Guru::whereNotNull('device_pin')
                ->where('status', 'aktif')
                ->get();

            foreach ($users as $g) {
                $result = $this->service->pushUserToDevice($device, [
                    'pin'  => $g->device_pin,
                    'name' => $g->nama_lengkap,
                    'rfid' => $g->rfid_uid ?? '',
                ]);
                $result['success'] ? $berhasil++ : $gagal++;
                usleep(150000);
            }

            $skip = Guru::whereNull('device_pin')->where('status', 'aktif')->count();
        }

        $tipe = $request->tipe === 'siswa' ? 'Siswa' : 'Guru';
        $msg  = "{$tipe} berhasil di-push ke {$device->nama_device}: {$berhasil} berhasil";
        if ($gagal > 0) $msg .= ", {$gagal} gagal";
        if ($skip  > 0) $msg .= ", {$skip} dilewati (belum punya PIN)";

        return back()->with('success', $msg);
    }
}