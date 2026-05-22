<?php

namespace App\Http\Controllers;

use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransWebhookController extends Controller
{
    public function __construct(private MidtransService $midtrans) {}

    public function handle(Request $request): JsonResponse
    {
        try {
            $payload = $request->all();

            Log::info('Midtrans webhook payload', ['order_id' => $payload['order_id'] ?? 'unknown']);

            $result = $this->midtrans->processWebhook($payload);

            return response()->json($result, $result['success'] ? 200 : 422);

        } catch (\Exception $e) {
            Log::error('Midtrans webhook error: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}