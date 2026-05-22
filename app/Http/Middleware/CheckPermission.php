<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        if (!$request->user()) {
            return redirect()->route('login');
        }

        foreach ($permissions as $permission) {
            if ($request->user()->can($permission)) {
                return $next($request);
            }
        }

        if ($request->expectsJson() || $request->header('X-Inertia')) {
            abort(403, 'Kamu tidak memiliki permission untuk aksi ini.');
        }

        return back()->with('error', 'Akses ditolak: permission tidak cukup.');
    }
}