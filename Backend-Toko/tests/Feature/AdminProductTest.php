<?php

use App\Models\Category;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductSpec;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

beforeEach(function () {
    Sanctum::actingAs(User::factory()->admin()->create());
});

/**
 * @return array<string, mixed>
 */
function validProductPayload(array $overrides = []): array
{
    return [
        'category_id' => Category::factory()->create()->id,
        'sku' => 'NEW-001',
        'name' => 'Produk Baru',
        'summary' => 'Ringkasan',
        'base_price' => 200000,
        'sale_price' => 150000,
        'stock' => 10,
        'image_url' => 'https://example.test/a.jpg',
        'is_active' => true,
        'specifications' => [
            ['spec_label' => 'Material', 'spec_value' => 'Katun'],
            ['spec_label' => 'Berat', 'spec_value' => '200 gram'],
        ],
        ...$overrides,
    ];
}

test('lists all products including inactive with pagination meta', function () {
    Product::factory()->create();
    Product::factory()->inactive()->create();

    $this->getJson('/api/admin/products')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.total', 2)
        ->assertJsonStructure(['data' => [['id', 'sku', 'is_active', 'image_url', 'deleted_at']]]);
});

test('filters products by search sku and status', function () {
    Product::factory()->create(['sku' => 'ABC-1', 'name' => 'Satu']);
    Product::factory()->inactive()->create(['sku' => 'XYZ-2', 'name' => 'Dua']);

    $this->getJson('/api/admin/products?search=abc')->assertJsonCount(1, 'data')->assertJsonPath('data.0.sku', 'ABC-1');
    $this->getJson('/api/admin/products?status=inactive')->assertJsonCount(1, 'data')->assertJsonPath('data.0.sku', 'XYZ-2');
});

test('creates a product with specifications', function () {
    $response = $this->postJson('/api/admin/products', validProductPayload())
        ->assertCreated()
        ->assertJsonPath('sku', 'NEW-001')
        ->assertJsonPath('sale_price', 150000)
        ->assertJsonCount(2, 'specifications')
        ->assertJsonPath('specifications.0.spec_label', 'Material')
        ->assertJsonPath('specifications.1.display_order', 2);

    expect(Product::find($response->json('id'))->effective_price)->toBe('150000.00');
});

test('validates product creation', function (array $overrides, string $field) {
    Product::factory()->create(['sku' => 'TAKEN']);

    $this->postJson('/api/admin/products', validProductPayload($overrides))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);
})->with([
    'duplicate sku' => [['sku' => 'TAKEN'], 'sku'],
    'negative price' => [['base_price' => -1], 'base_price'],
    'sale not lower than base' => [['sale_price' => 200000], 'sale_price'],
    'negative stock' => [['stock' => -5], 'stock'],
    'unknown category' => [['category_id' => '00000000-0000-0000-0000-000000000000'], 'category_id'],
    'missing name' => [['name' => ''], 'name'],
    'spec label missing' => [['specifications' => [['spec_value' => 'x']]], 'specifications.0.spec_label'],
    'spec value too long' => [['specifications' => [['spec_label' => 'A', 'spec_value' => str_repeat('x', 256)]]], 'specifications.0.spec_value'],
]);

test('shows inactive product detail', function () {
    $product = Product::factory()->inactive()->create();

    $this->getJson("/api/admin/products/{$product->id}")
        ->assertOk()
        ->assertJsonPath('is_active', false);
});

test('patch updates only sent fields and keeps specifications', function () {
    $product = Product::factory()->create(['name' => 'Lama', 'stock' => 5]);
    ProductSpec::factory()->for($product)->count(2)->create();

    $this->patchJson("/api/admin/products/{$product->id}", ['stock' => 9])
        ->assertOk()
        ->assertJsonPath('stock', 9)
        ->assertJsonPath('name', 'Lama')
        ->assertJsonCount(2, 'specifications');
});

test('update replaces specifications when sent', function () {
    $product = Product::factory()->create();
    ProductSpec::factory()->for($product)->count(3)->create();

    $this->putJson("/api/admin/products/{$product->id}", [
        'specifications' => [['spec_label' => 'Garansi', 'spec_value' => '1 tahun']],
    ])->assertOk()->assertJsonCount(1, 'specifications');

    expect($product->specifications()->count())->toBe(1);
});

test('update allows keeping own sku', function () {
    $product = Product::factory()->create(['sku' => 'SAME']);

    $this->patchJson("/api/admin/products/{$product->id}", ['sku' => 'SAME'])->assertOk();
});

test('update compares sale price with stored base price', function () {
    $product = Product::factory()->create(['base_price' => 100000]);

    $this->patchJson("/api/admin/products/{$product->id}", ['sale_price' => 120000])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('sale_price');

    $this->patchJson("/api/admin/products/{$product->id}", ['sale_price' => 90000])
        ->assertOk()
        ->assertJsonPath('sale_price', 90000);
});

test('deleting a product soft deletes it and keeps order history', function () {
    $item = OrderItem::factory()->create();
    $product = $item->product;

    $this->deleteJson("/api/admin/products/{$product->id}")->assertNoContent();

    expect(Product::find($product->id))->toBeNull()
        ->and(Product::withTrashed()->find($product->id))->not->toBeNull()
        ->and($item->fresh()->product)->not->toBeNull();

    $this->getJson("/api/products/{$product->id}")->assertNotFound();
});

test('returns 404 for unknown product', function () {
    $this->getJson('/api/admin/products/00000000-0000-0000-0000-000000000000')->assertNotFound();
});

test('generates sku automatically when empty', function () {
    $category = Category::factory()->create(['slug' => 'elektronik']);
    Product::factory()->for($category)->create(['sku' => 'ELE-001']);

    $first = $this->postJson('/api/admin/products', validProductPayload(['category_id' => $category->id, 'sku' => '']))
        ->assertCreated()
        ->json('sku');
    $second = $this->postJson('/api/admin/products', validProductPayload(['category_id' => $category->id, 'sku' => null]))
        ->assertCreated()
        ->json('sku');

    expect($first)->toBe('ELE-002')->and($second)->toBe('ELE-003');
});

test('generated sku skips numbers used by soft deleted products', function () {
    $category = Category::factory()->create(['slug' => 'sepatu']);
    Product::factory()->for($category)->create(['sku' => 'SEP-001'])->delete();

    $this->postJson('/api/admin/products', validProductPayload(['category_id' => $category->id, 'sku' => '']))
        ->assertCreated()
        ->assertJsonPath('sku', 'SEP-002');
});
