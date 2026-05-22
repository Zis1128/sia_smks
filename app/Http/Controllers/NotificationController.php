<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    /**
     * Ambil notifikasi untuk dropdown (JSON)
     */
    public function index(Request $request): JsonResponse
    {
        $user          = auth()->user();
        $notifications = $user->notifications()
            ->latest()
            ->limit(20)
            ->get()
            ->map(fn($n) => [
                'id'         => $n->id,
                'type'       => $n->data['type']    ?? 'info',
                'icon'       => $n->data['icon']    ?? 'bell',
                'color'      => $n->data['color']   ?? 'gray',
                'title'      => $n->data['title']   ?? 'Notifikasi',
                'message'    => $n->data['message'] ?? '',
                'url'        => $n->data['url']     ?? null,
                'read_at'    => $n->read_at,
                'created_at' => $n->created_at->diffForHumans(),
            ]);

        return response()->json([
            'notifications' => $notifications,
            'unread_count'  => $user->unreadNotifications()->count(),
        ]);
    }

    /**
     * Tandai satu notifikasi sudah dibaca
     */
    public function markRead(string $id): JsonResponse
    {
        auth()->user()
            ->notifications()
            ->where('id', $id)
            ->first()
            ?->markAsRead();

        return response()->json(['success' => true]);
    }

    /**
     * Tandai semua sudah dibaca
     */
    public function markAllRead(): JsonResponse
    {
        auth()->user()->unreadNotifications->markAsRead();
        return response()->json(['success' => true]);
    }

    /**
     * Hapus notifikasi
     */
    public function destroy(string $id): JsonResponse
    {
        auth()->user()
            ->notifications()
            ->where('id', $id)
            ->delete();

        return response()->json(['success' => true]);
    }

    /**
     * Halaman semua notifikasi
     */
    public function all(): Response
    {
        $user  = auth()->user();
        $notifs = $user->notifications()
            ->latest()
            ->paginate(20)
            ->through(fn($n) => [
                'id'         => $n->id,
                'type'       => $n->data['type']    ?? 'info',
                'icon'       => $n->data['icon']    ?? 'bell',
                'color'      => $n->data['color']   ?? 'gray',
                'title'      => $n->data['title']   ?? 'Notifikasi',
                'message'    => $n->data['message'] ?? '',
                'url'        => $n->data['url']     ?? null,
                'read_at'    => $n->read_at,
                'created_at' => $n->created_at->translatedFormat('d M Y, H:i'),
                'diff'       => $n->created_at->diffForHumans(),
            ]);

        // Tandai semua dibaca saat buka halaman
        $user->unreadNotifications->markAsRead();

        return Inertia::render('Notifications/Index', [
            'notifications' => $notifs,
        ]);
    }
}
