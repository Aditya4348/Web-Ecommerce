<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreOrderRequest;
use App\Http\Resources\Customer\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class OrderController extends Controller
{
    /**
     * Checkout: buat order dari isi cart dan kurangi stok.
     */
    public function store(StoreOrderRequest $request, OrderService $orderService): JsonResponse
    {
        $order = $orderService->checkout(
            $request->safe()->except('items'),
            $request->mergedItems(),
        );

        return OrderResource::make($order)
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Ringkasan order berdasarkan nomor order (halaman konfirmasi).
     */
    public function show(string $orderNumber): OrderResource
    {
        return OrderResource::make(
            Order::with('items')->where('order_number', $orderNumber)->firstOrFail()
        );
    }
}
