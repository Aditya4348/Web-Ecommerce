<?php

namespace App\Http\Resources\Customer;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Ringkasan order untuk halaman "Order berhasil".
 * Sengaja tanpa telepon, email, dan alamat karena endpoint ini publik.
 *
 * @mixin Order
 */
class OrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'orderNumber' => $this->order_number,
            'customerName' => $this->customer_name,
            'paymentMethod' => $this->payment_method,
            'status' => $this->status->value,
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
            'subtotal' => (float) $this->subtotal,
            'total' => (float) $this->total,
            'createdAt' => $this->created_at?->toISOString(),
        ];
    }
}
