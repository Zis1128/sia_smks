<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->validateCsrfTokens(except: [
        'midtrans/webhook',
    ]);
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
            \App\Http\Middleware\EnsureUserIsActive::class,
            \App\Http\Middleware\ShareNotificationCount::class,
            \App\Http\Middleware\MaintenanceMode::class,
        ]);

        $middleware->alias([
            'role'               => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission'         => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
            'check.role'         => \App\Http\Middleware\CheckRole::class,
            'check.permission'   => \App\Http\Middleware\CheckPermission::class,
            'active'             => \App\Http\Middleware\EnsureUserIsActive::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->respond(function (
            \Symfony\Component\HttpFoundation\Response $response,
            \Throwable $exception,
            \Illuminate\Http\Request $request
        ) {
            if ($response->getStatusCode() === 403 && $request->header('X-Inertia')) {
                return \Inertia\Inertia::render('Errors/403', [
                    'message' => $exception->getMessage() ?: 'Akses ditolak.',
                ])->toResponse($request)->setStatusCode(403);
            }
            return $response;
        });
    })->create();