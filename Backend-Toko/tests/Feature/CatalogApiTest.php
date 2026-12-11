<?php

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductSpec;
use App\OrderStatus;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;

uses(RefreshDatabase::class);

/**
 * @return list<string>
 */
function productNames(TestResponse $response): array
{
    return collect($response->json('data'))->pluck('name')->all();
}

describe('GET /api/categories', function () {
    test('returns only active categories ordered with active product count', function () {
        $second = Category::factory()->create(['name' => 'Kedua', 'display_order' => 2]);
        $first = Category::factory()->create(['name' => 'Pertama', 'display_order' => 1]);
        Category::factory()->create(['is_active' => false]);
        Product::factory()->count(2)->for($first)->create();
        Product::factory()->for($first)->inactive()->create();

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.id', $first->id)
            ->assertJsonPath('0.CategoryCount', 2)
            ->assertJsonPath('1.id', $second->id)
            ->assertJsonPath('1.CategoryCount', 0)
            ->assertJsonStructure([['id', 'name', 'slug', 'icon_name', 'display_order', 'is_active', 'CategoryCount']]);
    });
});

describe('GET /api/products', function () {
    test('returns paginated response matching the frontend contract', function () {
        Product::factory()->count(3)->create();

        $this->getJson('/api/products?limit=2')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertExactJson([
                'data' => $this->getJson('/api/products?limit=2')->json('data'),
                'meta' => [
                    'total' => 3, 'page' => 1, 'limit' => 2, 'totalPages' => 2,
                    'hasNextPage' => true, 'hasPrevPage' => false,
                ],
            ])
            ->assertJsonStructure(['data' => [[
                'id', 'sku', 'name', 'description', 'base_price', 'sale_price', 'stock',
                'is_in_stock', 'is_popular', 'is_new', 'category' => ['id', 'name', 'icon_name'], 'images' => [['image_url']],
            ]]])
            ->assertJsonMissingPath('data.0.specifications');
    });

    test('second page reports previous page', function () {
        Product::factory()->count(3)->create();

        $this->getJson('/api/products?limit=2&page=2')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.hasPrevPage', true)
            ->assertJsonPath('meta.hasNextPage', false);
    });

    test('prices are numbers and stock flags are correct', function () {
        Product::factory()->state(['base_price' => 100000])->onSale()->outOfStock()->create();

        $this->getJson('/api/products')
            ->assertJsonPath('data.0.base_price', 100000)
            ->assertJsonPath('data.0.sale_price', 80000)
            ->assertJsonPath('data.0.stock', 0)
            ->assertJsonPath('data.0.is_in_stock', false);
    });

    test('hides inactive and soft deleted products', function () {
        Product::factory()->create(['name' => 'Tampil']);
        Product::factory()->inactive()->create();
        Product::factory()->create()->delete();

        expect(productNames($this->getJson('/api/products')))->toBe(['Tampil']);
    });

    test('searches by name case insensitively', function () {
        Product::factory()->create(['name' => 'Headphone Wireless']);
        Product::factory()->create(['name' => 'Meja Kayu']);

        expect(productNames($this->getJson('/api/products?search=headphone')))->toBe(['Headphone Wireless']);
    });

    test('search treats wildcard characters literally', function () {
        Product::factory()->create(['name' => 'Diskon 100%']);
        Product::factory()->create(['name' => 'Meja Kayu']);

        expect(productNames($this->getJson('/api/products?search=%25')))->toBe(['Diskon 100%']);
    });

    test('filters by category id or slug', function () {
        $audio = Category::factory()->create(['slug' => 'audio']);
        Product::factory()->for($audio)->create(['name' => 'Speaker']);
        Product::factory()->create(['name' => 'Kemeja']);

        expect(productNames($this->getJson("/api/products?category={$audio->id}")))->toBe(['Speaker'])
            ->and(productNames($this->getJson('/api/products?category=audio')))->toBe(['Speaker']);
    });

    test('filters by effective price range', function () {
        Product::factory()->create(['name' => 'Murah', 'base_price' => 50000]);
        Product::factory()->create(['name' => 'Diskon', 'base_price' => 500000, 'sale_price' => 150000]);
        Product::factory()->create(['name' => 'Mahal', 'base_price' => 900000]);

        expect(productNames($this->getJson('/api/products?minPrice=100000&maxPrice=200000')))->toBe(['Diskon']);
    });

    test('filters only in stock products with string boolean', function (string $value, array $expected) {
        Product::factory()->create(['name' => 'Ada']);
        Product::factory()->outOfStock()->create(['name' => 'Habis']);

        expect(productNames($this->getJson("/api/products?onlyInStock={$value}&sortBy=price-asc")))
            ->toEqualCanonicalizing($expected);
    })->with([
        'true' => ['true', ['Ada']],
        'false' => ['false', ['Ada', 'Habis']],
    ]);

    test('sorts by effective price', function () {
        Product::factory()->create(['name' => 'B', 'base_price' => 200000]);
        Product::factory()->create(['name' => 'A', 'base_price' => 300000, 'sale_price' => 100000]);
        Product::factory()->create(['name' => 'C', 'base_price' => 250000]);

        expect(productNames($this->getJson('/api/products?sortBy=price-asc')))->toBe(['A', 'B', 'C'])
            ->and(productNames($this->getJson('/api/products?sortBy=price-desc')))->toBe(['C', 'B', 'A']);
    });

    test('featured sort shows popular products first', function () {
        Product::factory()->create(['name' => 'Biasa']);
        Product::factory()->create(['name' => 'Populer', 'is_popular' => true]);

        expect(productNames($this->getJson('/api/products?sortBy=featured'))[0])->toBe('Populer');
    });

    test('combines all filters', function () {
        $shoes = Category::factory()->create();
        Product::factory()->for($shoes)->create(['name' => 'Sepatu Lari', 'base_price' => 400000]);
        Product::factory()->for($shoes)->outOfStock()->create(['name' => 'Sepatu Lari Habis', 'base_price' => 400000]);
        Product::factory()->for($shoes)->create(['name' => 'Sepatu Lari Mahal', 'base_price' => 2000000]);
        Product::factory()->create(['name' => 'Sepatu Lari Lain', 'base_price' => 400000]);

        $response = $this->getJson("/api/products?search=lari&category={$shoes->id}&minPrice=0&maxPrice=1000000&onlyInStock=true&sortBy=price-asc");

        expect(productNames($response))->toBe(['Sepatu Lari']);
    });

    test('validates query parameters', function (string $query, string $field) {
        $this->getJson("/api/products?{$query}")
            ->assertUnprocessable()
            ->assertJsonValidationErrors($field);
    })->with([
        'invalid sort' => ['sortBy=random', 'sortBy'],
        'negative min price' => ['minPrice=-1', 'minPrice'],
        'max below min' => ['minPrice=500&maxPrice=100', 'maxPrice'],
        'limit too large' => ['limit=1000', 'limit'],
        'page zero' => ['page=0', 'page'],
        'invalid boolean' => ['onlyInStock=maybe', 'onlyInStock'],
    ]);
});

describe('GET /api/products/{id}', function () {
    test('returns product detail with category, images and ordered specifications', function () {
        $product = Product::factory()->create();
        ProductImage::factory()->for($product)->create(['display_order' => 1]);
        ProductSpec::factory()->for($product)->create(['spec_label' => 'Berat', 'display_order' => 2]);
        ProductSpec::factory()->for($product)->create(['spec_label' => 'Material', 'display_order' => 1]);

        $this->getJson("/api/products/{$product->id}")
            ->assertOk()
            ->assertJsonPath('id', $product->id)
            ->assertJsonPath('category.id', $product->category_id)
            ->assertJsonCount(1, 'images')
            ->assertJsonPath('specifications.0.spec_label', 'Material')
            ->assertJsonPath('specifications.1.spec_label', 'Berat')
            ->assertJsonStructure([
                'id', 'sku', 'name', 'summary', 'description', 'base_price', 'sale_price', 'stock',
                'category_id', 'created_at', 'updated_at', 'category',
                'specifications' => [['id', 'product_id', 'spec_label', 'spec_value', 'display_order']],
            ]);
    });

    test('falls back to main image when product has no gallery', function () {
        $product = Product::factory()->create(['image_url' => 'https://example.test/a.jpg']);

        $this->getJson("/api/products/{$product->id}")
            ->assertJsonPath('images.0.image_url', 'https://example.test/a.jpg');
    });

    test('returns 404 for missing, inactive, deleted or malformed ids', function (Closure $makeId) {
        $this->getJson('/api/products/'.$makeId())
            ->assertNotFound()
            ->assertExactJson(['message' => 'Resource not found.']);
    })->with([
        'missing' => [fn () => (string) Str::uuid()],
        'inactive' => [fn () => Product::factory()->inactive()->create()->id],
        'soft deleted' => [fn () => tap(Product::factory()->create())->delete()->id],
        'malformed' => [fn () => 'bukan-uuid'],
    ]);
});

test('sold count sums quantities from non cancelled orders only', function () {
    $product = Product::factory()->create();
    Product::factory()->create(['name' => 'Belum Laku']);
    OrderItem::factory()->for($product)->for(Order::factory())->create(['quantity' => 2]);
    OrderItem::factory()->for($product)->for(Order::factory())->create(['quantity' => 3]);
    OrderItem::factory()->for($product)->for(Order::factory()->state(['status' => OrderStatus::Cancelled]))->create(['quantity' => 10]);

    $this->getJson("/api/products/{$product->id}")->assertJsonPath('sold_count', 5);

    $list = collect($this->getJson('/api/products')->json('data'))->keyBy('name');
    expect($list[$product->name]['sold_count'])->toBe(5)
        ->and($list['Belum Laku']['sold_count'])->toBe(0);
});
