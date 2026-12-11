<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\OrderIndexRequest;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Http\Resources\Admin\OrderResource;
use App\Models\Order;
use App\Models\Product;
use App\OrderStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    /**
     * Daftar order terbaru dengan filter status dan pencarian nomor order / nama pembeli.
     */
    public function index(OrderIndexRequest $request): JsonResponse
    {
        $orders = Order::query()
            ->withCount('items')
            ->when($request->filled('status'), fn (Builder $query) => $query->where('status', $request->input('status')))
            ->when($request->filled('search'), function (Builder $query) use ($request) {
                $term = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $request->string('search')->trim()->value());
                $query->where(fn (Builder $searchQuery) => $searchQuery
                    ->whereRaw("order_number LIKE ? ESCAPE '!'", ["%{$term}%"])
                    ->orWhereRaw("customer_name LIKE ? ESCAPE '!'", ["%{$term}%"]));
            })
            ->latest()
            ->paginate($request->integer('limit', OrderIndexRequest::DEFAULT_LIMIT))
            ->withQueryString();

        return $this->paginatedResponse($orders, OrderResource::class, $request);
    }

    /**
     * Detail order beserta item.
     */
    public function show(string $order): OrderResource
    {
        return OrderResource::make(Order::with('items')->findOrFail($order));
    }

    /**
     * Ubah status order. Membatalkan order mengembalikan stok setiap item (dalam transaksi).
     * Order yang sudah dibatalkan tidak bisa diubah lagi agar stok tidak terhitung ganda.
     */
    public function updateStatus(UpdateOrderStatusRequest $request, string $order): OrderResource
    {
        $newStatus = $request->enum('status', OrderStatus::class);

        $order = DB::transaction(function () use ($order, $newStatus): Order {
            $order = Order::with('items')->lockForUpdate()->findOrFail($order);

            if ($order->status === OrderStatus::Cancelled && $newStatus !== OrderStatus::Cancelled) {
                throw ValidationException::withMessages(['status' => 'Order yang sudah dibatalkan tidak bisa diubah.']);
            }

            if ($order->status !== OrderStatus::Cancelled && $newStatus === OrderStatus::Cancelled) {
                foreach ($order->items as $item) {
                    Product::withTrashed()->whereKey($item->product_id)->increment('stock', $item->quantity);
                }
            }

            $order->update(['status' => $newStatus]);

            return $order;
        });

        return OrderResource::make($order);
    }
}
