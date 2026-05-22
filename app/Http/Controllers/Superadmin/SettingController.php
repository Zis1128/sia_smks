<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(): Response
    {
        $groups = ['school', 'absensi', 'payment', 'notifikasi', 'system', 'appearance','sosmed'];
        $settings = [];

        foreach ($groups as $group) {
            $settings[$group] = Setting::where('group', $group)
                ->get(['key', 'value', 'label', 'group'])
                ->keyBy('key')
                ->map(fn($s) => ['value' => $s->value, 'label' => $s->label])
                ->toArray();
        }

        return Inertia::render('Superadmin/Settings/Index', [
            'settings' => $settings,
            'env' => [
                'fonnte_key'     => env('FONNTE_API_KEY') ? '••••••' . substr(env('FONNTE_API_KEY'), -4) : '',
                'midtrans_mode'  => env('MIDTRANS_IS_PRODUCTION', false) ? 'Production' : 'Sandbox',
                'midtrans_key'   => env('MIDTRANS_CLIENT_KEY') ? '••••••' . substr(env('MIDTRANS_CLIENT_KEY'), -4) : '',
                'app_env'        => env('APP_ENV', 'local'),
                'app_url'        => env('APP_URL', ''),
            ],
        ]);
    }

    public function updateSchool(Request $request): RedirectResponse
{
    $request->validate([
        'school_name'    => ['required', 'string', 'max:100'],
        'school_npsn'    => ['nullable', 'string', 'max:20'],
        'school_address' => ['nullable', 'string'],
        'school_phone'   => ['nullable', 'string', 'max:20'],
        'school_email'   => ['nullable', 'email'],
        'school_website' => ['nullable', 'url'],
        'school_kepala'  => ['nullable', 'string', 'max:100'],
        'app_title'      => ['nullable', 'string', 'max:20'],
        'school_logo'    => ['nullable', 'image', 'mimes:png,jpg,jpeg', 'max:2048'],
        'school_favicon' => ['nullable', 'image', 'mimes:png,jpg,jpeg,ico', 'max:512'],
    ]);


    // Handle favicon upload
    if ($request->hasFile('school_favicon')) {
        $oldFavicon = Setting::get('school_favicon', '');
        if ($oldFavicon && \Storage::disk('public')->exists($oldFavicon)) {
            \Storage::disk('public')->delete($oldFavicon);
        }
        $path = $request->file('school_favicon')->store('favicons', 'public');
        Setting::set('school_favicon', $path, 'school');
    }

    // Upload logo
    if ($request->hasFile('school_logo')) {
        // Hapus logo lama
        $oldLogo = Setting::get('school_logo', '');
        if ($oldLogo && \Storage::disk('public')->exists($oldLogo)) {
            \Storage::disk('public')->delete($oldLogo);
        }
        $path = $request->file('school_logo')->store('logos', 'public');
        Setting::set('school_logo', $path, 'school');
    }

    // Simpan setting lainnya
    Setting::bulkSet($request->only([
        'school_name', 'school_npsn', 'school_address',
        'school_phone', 'school_email', 'school_website',
        'school_kepala', 'app_title',
    ]), 'school');

    return back()->with('success', 'Profil sekolah berhasil disimpan.');
}

    public function updateAbsensi(Request $request): RedirectResponse
    {
        $request->validate([
            'absensi_jam_masuk'  => ['required'],
            'absensi_jam_pulang' => ['required'],
            'absensi_toleransi'  => ['required', 'integer', 'min:0', 'max:60'],
            'absensi_min_hadir'  => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        Setting::bulkSet($request->only([
            'absensi_jam_masuk', 'absensi_jam_pulang',
            'absensi_toleransi', 'absensi_min_hadir',
        ]), 'absensi');

        return back()->with('success', 'Pengaturan absensi berhasil disimpan.');
    }

    public function updatePayment(Request $request): RedirectResponse
    {
        $request->validate([
            'payment_bank_name'    => ['nullable', 'string', 'max:50'],
            'payment_bank_account' => ['nullable', 'string', 'max:30'],
            'payment_bank_holder'  => ['nullable', 'string', 'max:100'],
            'payment_due_day'      => ['required', 'integer', 'min:1', 'max:28'],
        ]);

        Setting::bulkSet($request->only([
            'payment_bank_name', 'payment_bank_account',
            'payment_bank_holder', 'payment_due_day',
        ]), 'payment');

        return back()->with('success', 'Pengaturan pembayaran berhasil disimpan.');
    }

    public function updateNotifikasi(Request $request): RedirectResponse
    {
        Setting::bulkSet([
            'notif_wa_enabled'    => $request->boolean('notif_wa_enabled') ? '1' : '0',
            'notif_absensi_masuk' => $request->boolean('notif_absensi_masuk') ? '1' : '0',
            'notif_absensi_pulang'=> $request->boolean('notif_absensi_pulang') ? '1' : '0',
            'notif_absensi_alfa'  => $request->boolean('notif_absensi_alfa') ? '1' : '0',
            'notif_tagihan'       => $request->boolean('notif_tagihan') ? '1' : '0',
        ], 'notifikasi');

        return back()->with('success', 'Pengaturan notifikasi berhasil disimpan.');
    }

    public function clearCache(): RedirectResponse
    {
        Artisan::call('cache:clear');
        Artisan::call('config:clear');
        Artisan::call('route:clear');
        Artisan::call('view:clear');
        Setting::clearCache();

        return back()->with('success', 'Cache berhasil dibersihkan.');
    }

    public function toggleMaintenance(Request $request): RedirectResponse
    {
        $current = Setting::get('system_maintenance', '0');
        $new     = $current === '1' ? '0' : '1';
        Setting::set('system_maintenance', $new, 'system');

        $msg = $new === '1' ? 'Mode maintenance AKTIF.' : 'Mode maintenance NONAKTIF.';
        return back()->with('success', $msg);
    }

    public function updateAppearance(Request $request): RedirectResponse
{
    $request->validate([
        'color_primary' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        'color_sidebar' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        'color_topbar'  => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        'color_content' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        'color_text'    => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
    ]);

    Setting::bulkSet($request->only([
        'color_primary', 'color_sidebar',
        'color_topbar', 'color_content', 'color_text',
    ]), 'appearance');

    return back()->with('success', 'Tampilan berhasil diperbarui.');
}

    public function updateSosmed(Request $request): RedirectResponse
    {
        $request->validate([
            'sosmed_instagram' => ['nullable', 'url', 'max:255'],
            'sosmed_facebook'  => ['nullable', 'url', 'max:255'],
            'sosmed_youtube'   => ['nullable', 'url', 'max:255'],
            'sosmed_tiktok'    => ['nullable', 'url', 'max:255'],
            'sosmed_twitter'   => ['nullable', 'url', 'max:255'],
        ]);

        Setting::bulkSet($request->only([
            'sosmed_instagram', 'sosmed_facebook',
            'sosmed_youtube', 'sosmed_tiktok', 'sosmed_twitter',
        ]), 'sosmed');

        return back()->with('success', 'Akun sosial media berhasil diperbarui.');
    }
}
