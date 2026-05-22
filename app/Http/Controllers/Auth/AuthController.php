<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use App\Models\Setting;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => true,
            'error'            => session('error'),
            'sosmed' => [
                'instagram' => Setting::get('sosmed_instagram', ''),
                'facebook'  => Setting::get('sosmed_facebook',  ''),
                'youtube'   => Setting::get('sosmed_youtube',   ''),
                'tiktok'    => Setting::get('sosmed_tiktok',    ''),
                'twitter'   => Setting::get('sosmed_twitter',   ''),
            ],
        ]);
    }

    public function login(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = Auth::user();

        $user->update([
            'last_login_at' => now(),
            'last_login_ip' => $request->ip(),
        ]);
        // ✅ Set flag untuk splash screen
        session(['just_logged_in' => true]);
        return redirect()->intended($this->redirectBasedOnRole($user->primary_role));
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }

    private function redirectBasedOnRole(string $role): string
    {
        return match ($role) {
            'superadmin'     => route('superadmin.dashboard'),
            'guru'           => route('guru.dashboard'),
            'wali_kelas'     => route('wali-kelas.dashboard'),
            'waka_kurikulum' => route('waka.dashboard'),
            'bendahara'      => route('bendahara.dashboard'),
            'siswa'          => route('siswa.dashboard'),
            'orang_tua'      => route('orang-tua.dashboard'),
            default          => '/',
        };
    }
}