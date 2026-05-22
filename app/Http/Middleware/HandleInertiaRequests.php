<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): string|null
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    'id'     => $request->user()->id,
                    'name'   => $request->user()->name,
                    'email'  => $request->user()->email,
                    'roles'  => $request->user()->getRoleNames()->toArray(),
                    'permissions' => $request->user()->getAllPermissions()->pluck('name'),
                    'profile' => $request->user()->profile?->foto_url,
                ] : null,
            ],
            'notif_count' => fn() => $request->user()?->unreadNotifications()->count() ?? 0,
    
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error'   => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
            'app' => [
                'name'   => config('app.name'),
                'school' => config('school.name', 'SMKS Islam YPI 2 Way Jepara'),
                'logo'   => config('school.logo', null),
            ],
            // Di method share()
            'schoolLogo' => fn() => \App\Models\Setting::get('school_logo')
                ? asset('storage/' . \App\Models\Setting::get('school_logo'))
                : null,
            'appTitle'   => fn() => \App\Models\Setting::get('app_title', 'SIA'),
            'schoolName' => fn() => \App\Models\Setting::get('school_name', 'SMKS Islam YPI 2'),
            'schoolFavicon' => fn() => \App\Models\Setting::get('school_favicon')
            ? asset('storage/' . \App\Models\Setting::get('school_favicon'))
            : null,
            'justLoggedIn' => fn() => tap(
            session('just_logged_in', false),
            fn() => session()->forget('just_logged_in')  // ← hapus setelah dibaca
             ),
        ];
    }
}