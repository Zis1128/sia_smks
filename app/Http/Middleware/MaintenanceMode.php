<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class MaintenanceMode
{
    public function handle(Request $request, Closure $next): Response
{
    $isMaintenance = Setting::get('system_maintenance', '0') === '1';

    if (!$isMaintenance) {
        return $next($request);
    }

    // ✅ Skip route login/logout/assets — superadmin tetap bisa login
    if ($request->routeIs('login')      ||
        $request->routeIs('logout')     ||
        $request->routeIs('password.*') ||
        $request->is('build/*')         ||
        $request->is('storage/*')       ||
        $request->is('midtrans/*')) {
        return $next($request);
    }

    // ✅ Superadmin yang sudah login → lewat
    if (auth()->check() && auth()->user()->hasRole('superadmin')) {
        return $next($request);
    }

    // ❌ Semua yang lain → tampil halaman maintenance
    return Inertia::render('Maintenance', [
        'school_name'   => Setting::get('school_name',  'SMKS Islam YPI 2 Way Jepara'),
        'contact_email' => Setting::get('school_email', ''),
        'contact_phone' => Setting::get('school_phone', ''),
    ])->toResponse($request)->setStatusCode(503);
}
}