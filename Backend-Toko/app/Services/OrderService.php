<?php

namespace App\Services;

use App\Exceptions\InsufficientStockException;
use App\Models\Order;
use App\Models\Product;
use App\OrderStatus;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderService
{
    /**
     * Buat order dan kurangi stok secara atomik.
     *
     * Produk dikunci (`lockForUpdate`) agar dua checkout bersamaan tidak membuat stok minus.
     * Harga diambil dari database (harga efektif), bukan dari client.
     *
     * @param  array{customerName: string, customerPhone: string, customerEmail?: ?string, shippingAddress: string, paymentMethod?: ?string}  $customer
     * @param  array<string, int>  $quantities  productId => quantity (sudah digabung)
     *
     * @throws InsufficientStockException
     */
    public function checkout(array $customer, array $quantities): Order
    {
        return DB::transaction(function () use ($customer, $quantities): Order {
            $productIds = array_keys($quantities);
            sort($productIds); // urutan kunci konsisten untuk mencegah deadlock

            $products = Product::active()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $this->ensureStockIsAvailable($products, $quantities);

            $items = [];
            $subtotalCents = 0;

            foreach ($quantities as $productId => $quantity) {
                $product = $products[$productId];
                $unitPriceCents = $this->toCents($product->effective_price);
                $lineTotalCents = $unitPriceCents * $quantity;
                $subtotalCents += $lineTotalCents;

                $items[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit_price' => $this->fromCents($unitPriceCents),
                    'quantity' => $quantity,
                    'line_total' => $this->fromCents($lineTotalCents),
                ];

                $product->decrement('stock', $quantity);
            }

            $order = Order::create([
                'order_number' => $this->generateOrderNumber(),
                'customer_name' => $customer['customerName'],
                'customer_phone' => $customer['customerPhone'],
                'customer_email' => $customer['customerEmail'] ?? null,
                'shipping_address' => $customer['shippingAddress'],
                'payment_method' => $customer['paymentMethod'] ?? 'cod',
                'subtotal' => $this->fromCents($subtotalCents),
                'total' => $this->fromCents($subtotalCents), // ongkir gratis
                'status' => OrderStatus::Pending,
            ]);

            $order->items()->createMany($items);

            return $order->load('items');
        });
    }

    /**
     * Kumpulkan semua item yang stoknya kurang, lalu tolak sekaligus.
     *
     * @param  Collection<string, Product>  $products
     * @param  array<string, int>  $quantities
     *
     * @throws InsufficientStockException
     */
    private function ensureStockIsAvailable($products, array $quantities): void
    {
        $shortages = [];

        foreach ($quantities as $productId => $quantity) {
            $product = $products->get($productId);
            $available = $product?->stock ?? 0;

            if ($quantity > $available) {
                $shortages[] = [
                    'productId' => $productId,
                    'name' => $product?->name ?? '',
                    'requested' => $quantity,
                    'available' => $available,
                ];
            }
        }

        if ($shortages !== []) {
            throw new InsufficientStockException($shortages);
        }
    }

    /**
     * Nomor order acak (mis. ORD-20261211-K7Q2M9XA) agar tidak mudah ditebak di endpoint publik.
     */
    private function generateOrderNumber(): string
    {
        do {
            $number = 'ORD-'.now()->format('Ymd').'-'.Str::upper(Str::random(8));
        } while (Order::where('order_number', $number)->exists());

        return $number;
    }

    private function toCents(string $amount): int
    {
        return (int) round(((float) $amount) * 100);
    }

    private function fromCents(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }
}
