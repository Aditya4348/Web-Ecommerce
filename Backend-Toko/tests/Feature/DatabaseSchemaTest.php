<?php

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductSpec;
use App\Models\User;
use App\OrderStatus;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

test('all shop tables exist', function (string $table) {
    expect(Schema::hasTable($table))->toBeTrue();
})->with(['categories', 'products', 'product_images', 'product_specs', 'orders', 'order_items']);

test('users table has is_admin column defaulting to false', function () {
    $user = User::factory()->create();

    expect(Schema::hasColumn('users', 'is_admin'))->toBeTrue()
        ->and($user->fresh()->is_admin)->toBeFalse();
});

test('is_admin cannot be mass assigned', function () {
    $user = User::factory()->create();
    $user->update(['is_admin' => true]);

    expect($user->fresh()->is_admin)->toBeFalse();
});

test('models use uuid primary keys', function () {
    $product = Product::factory()->create();

    expect(Str::isUuid($product->id))->toBeTrue()
        ->and(Str::isUuid($product->category_id))->toBeTrue();
});

test('product relations and casts work', function () {
    $product = Product::factory()->state(['base_price' => 100000, 'stock' => 3])->onSale()->create();
    ProductImage::factory()->for($product)->create(['display_order' => 1]);
    ProductSpec::factory()->for($product)->create(['spec_label' => 'Berat', 'display_order' => 2]);
    ProductSpec::factory()->for($product)->create(['spec_label' => 'Material', 'display_order' => 1]);

    $product->refresh();

    expect($product->category)->toBeInstanceOf(Category::class)
        ->and($product->images)->toHaveCount(1)
        ->and($product->specifications->pluck('spec_label')->all())->toBe(['Material', 'Berat'])
        ->and($product->base_price)->toBe('100000.00')
        ->and($product->effective_price)->toBe('80000.00')
        ->and($product->is_in_stock)->toBeTrue()
        ->and($product->is_active)->toBeTrue();
});

test('effective price falls back to base price and out of stock is detected', function () {
    $product = Product::factory()->outOfStock()->create(['base_price' => 50000]);

    expect($product->refresh()->effective_price)->toBe('50000.00')
        ->and($product->is_in_stock)->toBeFalse();
});

test('active scope hides inactive products', function () {
    Product::factory()->create();
    Product::factory()->inactive()->create();

    expect(Product::active()->count())->toBe(1);
});

test('deleting a product cascades its specs and images', function () {
    $product = Product::factory()->create();
    ProductSpec::factory()->for($product)->create();
    ProductImage::factory()->for($product)->create();

    $product->forceDelete();

    expect(ProductSpec::count())->toBe(0)
        ->and(ProductImage::count())->toBe(0);
});

test('soft deleted product stays readable from order item', function () {
    $item = OrderItem::factory()->create();
    $item->product->delete();

    expect($item->fresh()->product)->not->toBeNull()
        ->and($item->product->trashed())->toBeTrue();
});

test('order casts status to enum and has items', function () {
    $order = Order::factory()->has(OrderItem::factory()->count(2), 'items')->create();

    expect($order->refresh()->status)->toBe(OrderStatus::Pending)
        ->and($order->items)->toHaveCount(2);
});

test('product sku must be unique', function () {
    Product::factory()->create(['sku' => 'SKU-1']);
    Product::factory()->create(['sku' => 'SKU-1']);
})->throws(QueryException::class);

test('products have a stored effective_price column', function () {
    $onSale = Product::factory()->state(['base_price' => 100000])->onSale()->create();
    $regular = Product::factory()->create(['base_price' => 50000]);

    expect(Product::whereKey($onSale->id)->value('effective_price'))->toEqual('80000.00')
        ->and(Product::whereKey($regular->id)->value('effective_price'))->toEqual('50000.00');
});

test('catalog filter indexes exist', function () {
    $productIndexes = collect(Schema::getIndexes('products'))->pluck('columns')->all();
    $categoryIndexes = collect(Schema::getIndexes('categories'))->pluck('columns')->all();

    expect($productIndexes)->toContain(
        ['name'],
        ['is_active', 'category_id', 'effective_price'],
        ['is_active', 'effective_price'],
        ['is_active', 'stock'],
        ['is_active', 'is_popular', 'created_at'],
    )->and($categoryIndexes)->toContain(['is_active', 'display_order']);
});
