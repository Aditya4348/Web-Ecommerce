<?php

use App\Models\Order;
use App\Models\Product;
use App\OrderStatus;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

/**
 * @param  list<array{productId: string, quantity: int}>  $items
 * @return array<string, mixed>
 */
function checkoutPayload(array $items, array $overrides = []): array
{
    return [
        'customerName' => 'Budi Santoso',
        'customerPhone' => '081234567890',
        'customerEmail' => 'budi@example.test',
        'shippingAddress' => 'Jl. Merdeka No. 1, Jakarta',
        'paymentMethod' => 'cod',
        'items' => $items,
        ...$overrides,
    ];
}

describe('POST /api/orders', function () {
    test('creates order, reduces stock and returns summary', function () {
        $headphone = Product::factory()->create(['name' => 'Headphone', 'base_price' => 100000, 'stock' => 5]);
        $speaker = Product::factory()->create(['name' => 'Speaker', 'base_price' => 50000, 'stock' => 3]);

        $response = $this->postJson('/api/orders', checkoutPayload([
            ['productId' => $headphone->id, 'quantity' => 2],
            ['productId' => $speaker->id, 'quantity' => 3],
        ]))->assertCreated()
            ->assertJsonPath('customerName', 'Budi Santoso')
            ->assertJsonPath('status', 'pending')
            ->assertJsonPath('subtotal', 350000)
            ->assertJsonPath('total', 350000)
            ->assertJsonCount(2, 'items')
            ->assertJsonMissingPath('customerPhone')
            ->assertJsonMissingPath('shippingAddress');

        expect($response->json('orderNumber'))->toMatch('/^ORD-\d{8}-[A-Z0-9]{8}$/')
            ->and($headphone->fresh()->stock)->toBe(3)
            ->and($speaker->fresh()->stock)->toBe(0);

        $order = Order::with('items')->sole();
        expect($order->status)->toBe(OrderStatus::Pending)
            ->and($order->customer_phone)->toBe('081234567890')
            ->and($order->items)->toHaveCount(2)
            ->and($order->items->firstWhere('product_id', $headphone->id)->line_total)->toBe('200000.00');
    });

    test('uses effective sale price from server and ignores client prices', function () {
        $product = Product::factory()->create(['base_price' => 200000, 'sale_price' => 150000, 'stock' => 5]);

        $this->postJson('/api/orders', checkoutPayload([
            ['productId' => $product->id, 'quantity' => 2, 'price' => 1],
        ], ['total' => 1]))
            ->assertCreated()
            ->assertJsonPath('items.0.unitPrice', 150000)
            ->assertJsonPath('items.0.lineTotal', 300000)
            ->assertJsonPath('total', 300000);
    });

    test('calculates totals with decimal prices exactly', function () {
        $product = Product::factory()->create(['base_price' => 19999.99, 'stock' => 10]);

        $this->postJson('/api/orders', checkoutPayload([['productId' => $product->id, 'quantity' => 3]]))
            ->assertCreated()
            ->assertJsonPath('total', 59999.97);
    });

    test('merges duplicate product lines', function () {
        $product = Product::factory()->create(['stock' => 5]);

        $this->postJson('/api/orders', checkoutPayload([
            ['productId' => $product->id, 'quantity' => 2],
            ['productId' => $product->id, 'quantity' => 1],
        ]))->assertCreated()
            ->assertJsonCount(1, 'items')
            ->assertJsonPath('items.0.quantity', 3);

        expect($product->fresh()->stock)->toBe(2);
    });

    test('rejects when stock is insufficient and changes nothing', function () {
        $enough = Product::factory()->create(['stock' => 10]);
        $short = Product::factory()->create(['name' => 'Jam Tangan', 'stock' => 1]);

        $this->postJson('/api/orders', checkoutPayload([
            ['productId' => $enough->id, 'quantity' => 2],
            ['productId' => $short->id, 'quantity' => 3],
        ]))->assertStatus(409)
            ->assertJsonCount(1, 'errors.stock')
            ->assertJsonPath('errors.stock.0.productId', $short->id)
            ->assertJsonPath('errors.stock.0.requested', 3)
            ->assertJsonPath('errors.stock.0.available', 1);

        expect($enough->fresh()->stock)->toBe(10)
            ->and($short->fresh()->stock)->toBe(1)
            ->and(Order::count())->toBe(0);
    });

    test('rejects merged duplicates that exceed stock', function () {
        $product = Product::factory()->create(['stock' => 2]);

        $this->postJson('/api/orders', checkoutPayload([
            ['productId' => $product->id, 'quantity' => 2],
            ['productId' => $product->id, 'quantity' => 1],
        ]))->assertStatus(409);

        expect($product->fresh()->stock)->toBe(2);
    });

    test('rejects out of stock product', function () {
        $product = Product::factory()->outOfStock()->create();

        $this->postJson('/api/orders', checkoutPayload([['productId' => $product->id, 'quantity' => 1]]))
            ->assertStatus(409)
            ->assertJsonPath('errors.stock.0.available', 0);
    });

    test('rejects missing, inactive or deleted products', function (Closure $makeId) {
        $this->postJson('/api/orders', checkoutPayload([['productId' => $makeId(), 'quantity' => 1]]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('items.0.productId');

        expect(Order::count())->toBe(0);
    })->with([
        'missing' => [fn () => (string) Str::uuid()],
        'inactive' => [fn () => Product::factory()->inactive()->create()->id],
        'soft deleted' => [fn () => tap(Product::factory()->create())->delete()->id],
    ]);

    test('validates checkout input', function (array $overrides, string $field) {
        $product = Product::factory()->create();

        $this->postJson('/api/orders', checkoutPayload([['productId' => $product->id, 'quantity' => 1]], $overrides))
            ->assertUnprocessable()
            ->assertJsonValidationErrors($field);
    })->with([
        'missing name' => [['customerName' => ''], 'customerName'],
        'invalid phone' => [['customerPhone' => 'abc'], 'customerPhone'],
        'invalid email' => [['customerEmail' => 'bukan-email'], 'customerEmail'],
        'missing address' => [['shippingAddress' => ''], 'shippingAddress'],
        'empty items' => [['items' => []], 'items'],
        'zero quantity' => [['items' => [['productId' => 'x', 'quantity' => 0]]], 'items.0.quantity'],
    ]);

    test('defaults payment method to cod', function () {
        $product = Product::factory()->create();

        $this->postJson('/api/orders', checkoutPayload([['productId' => $product->id, 'quantity' => 1]], ['paymentMethod' => null]))
            ->assertCreated()
            ->assertJsonPath('paymentMethod', 'cod');
    });
});

describe('GET /api/orders/{orderNumber}', function () {
    test('shows order summary by order number', function () {
        $product = Product::factory()->create(['stock' => 5]);
        $orderNumber = $this->postJson('/api/orders', checkoutPayload([['productId' => $product->id, 'quantity' => 1]]))
            ->json('orderNumber');

        $this->getJson("/api/orders/{$orderNumber}")
            ->assertOk()
            ->assertJsonPath('orderNumber', $orderNumber)
            ->assertJsonCount(1, 'items')
            ->assertJsonMissingPath('customerPhone');
    });

    test('returns 404 for unknown order number', function () {
        $this->getJson('/api/orders/ORD-20260101-ABCDEFGH')->assertNotFound();
        $this->getJson('/api/orders/sembarang')->assertNotFound();
    });
});
