<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ShareNotificationCount
{
    public function handle(Request $request, Closure $next)
    {
        if (auth()->check()) {
            Inertia::share('notif_count', fn() =>
                auth()->user()->unreadNotifications()->count()
            );
        }

        return $next($request);
    }
}
