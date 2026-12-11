<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

beforeEach(function () {
    config([
        'shop.admin.email' => 'admin@minishop.test',
        'shop.admin.password' => 'secret-pass-123',
    ]);
});

test('seeder fills the catalog with categories and products', function () {
    $this->seed(DatabaseSeeder::class);

    expect(Category::active()->count())->toBe(5)
        ->and(Product::active()->count())->toBeGreaterThanOrEqual(10)->toBeLessThanOrEqual(15);
});

test('seeded products have varied stock including empty and low stock', function () {
    $this->seed(DatabaseSeeder::class);

    expect(Product::where('stock', 0)->count())->toBeGreaterThanOrEqual(1)
        ->and(Product::whereBetween('stock', [1, 2])->count())->toBeGreaterThanOrEqual(1);
});

test('every seeded product has 3 to 5 ordered specifications and an image', function () {
    $this->seed(DatabaseSeeder::class);

    Product::with('specifications')->get()->each(function (Product $product) {
        expect($product->specifications->count())->toBeGreaterThanOrEqual(3)->toBeLessThanOrEqual(5)
            ->and($product->specifications->pluck('display_order')->all())->toBe(range(1, $product->specifications->count()))
            ->and($product->image_url)->toStartWith('https://');
    });
});

test('seeded sale prices are lower than base prices', function () {
    $this->seed(DatabaseSeeder::class);

    Product::whereNotNull('sale_price')->get()->each(
        fn (Product $product) => expect((float) $product->sale_price)->toBeLessThan((float) $product->base_price),
    );
});

test('admin is created from config with a hashed password', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::where('email', 'admin@minishop.test')->sole();

    expect($admin->is_admin)->toBeTrue()
        ->and(Hash::check('secret-pass-123', $admin->password))->toBeTrue();
});

test('admin seeder is skipped when credentials are missing', function () {
    config(['shop.admin.password' => null]);

    $this->seed(DatabaseSeeder::class);

    expect(User::count())->toBe(0)
        ->and(Product::count())->toBeGreaterThan(0);
});

test('seeder can run twice without duplicating data', function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    expect(Category::count())->toBe(5)
        ->and(Product::count())->toBe(count(ProductSeeder::PRODUCTS))
        ->and(User::where('is_admin', true)->count())->toBe(1);
});
