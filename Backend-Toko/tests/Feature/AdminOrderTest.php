<?php

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use App\OrderStatus;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

beforeEach(function () {
    Sanctum::actingAs(User::factory()->admin()->create());
});

test('lists orders with item count and pagination', function () {
    Order::factory()->has(OrderItem::factory()->count(2), 'items')->create();
    Order::factory()->create();

    $this->getJson('/api/admin/orders')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.total', 2)
        ->assertJsonStructure(['data' => [['id', 'order_number', 'customer_name', 'total', 'status', 'items_count']]])
        ->assertJsonMissingPath('data.0.items');
});

test('filters orders by status and searches by number or customer name', function () {
    Order::factory()->create(['order_number' => 'ORD-1', 'customer_name' => 'Budi']);
    Order::factory()->create(['order_number' => 'ORD-2', 'customer_name' => 'Sari', 'status' => OrderStatus::Paid]);

    $this->getJson('/api/admin/orders?status=paid')->assertJsonCount(1, 'data')->assertJsonPath('data.0.order_number', 'ORD-2');
    $this->getJson('/api/admin/orders?search=budi')->assertJsonCount(1, 'data')->assertJsonPath('data.0.order_number', 'ORD-1');
    $this->getJson('/api/admin/orders?search=ORD-2')->assertJsonCount(1, 'data');
    $this->getJson('/api/admin/orders?status=unknown')->assertUnprocessable()->assertJsonValidationErrors('status');
});

test('shows order detail with items', function () {
    $order = Order::factory()->has(OrderItem::factory()->count(2), 'items')->create();

    $this->getJson("/api/admin/orders/{$order->id}")
        ->assertOk()
        ->assertJsonCount(2, 'items')
        ->assertJsonStructure(['items' => [['product_id', 'product_name', 'unit_price', 'quantity', 'line_total']]]);
});

test('marks order as paid without touching stock', function () {
    $product = Product::factory()->create(['stock' => 5]);
    $order = Order::factory()->create();
    OrderItem::factory()->for($order)->for($product)->create(['quantity' => 2]);

    $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'paid'])
        ->assertOk()
        ->assertJsonPath('status', 'paid');

    expect($product->fresh()->stock)->toBe(5);
});

test('cancelling an order restores stock including soft deleted products', function () {
    $product = Product::factory()->create(['stock' => 5]);
    $deleted = Product::factory()->create(['stock' => 1]);
    $order = Order::factory()->create();
    OrderItem::factory()->for($order)->for($product)->create(['quantity' => 2]);
    OrderItem::factory()->for($order)->for($deleted)->create(['quantity' => 3]);
    $deleted->delete();

    $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'cancelled'])
        ->assertOk()
        ->assertJsonPath('status', 'cancelled');

    expect($product->fresh()->stock)->toBe(7)
        ->and(Product::withTrashed()->find($deleted->id)->stock)->toBe(4);
});

test('cancelling twice does not restore stock twice', function () {
    $product = Product::factory()->create(['stock' => 5]);
    $order = Order::factory()->create();
    OrderItem::factory()->for($order)->for($product)->create(['quantity' => 2]);

    $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'cancelled'])->assertOk();
    $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'cancelled'])->assertOk();

    expect($product->fresh()->stock)->toBe(7);
});

test('cancelled order cannot be reopened', function () {
    $order = Order::factory()->create(['status' => OrderStatus::Cancelled]);

    $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'pending'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('status');
});

test('validates status value', function () {
    $order = Order::factory()->create();

    $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'shipped'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('status');
});
