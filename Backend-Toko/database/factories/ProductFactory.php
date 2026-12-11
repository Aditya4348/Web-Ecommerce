<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $basePrice = fake()->numberBetween(50, 3000) * 1000;

        return [
            'category_id' => Category::factory(),
            'sku' => strtoupper(fake()->unique()->bothify('SKU-####-??')),
            'name' => ucfirst(fake()->words(3, true)),
            'summary' => fake()->sentence(),
            'description' => fake()->paragraph(),
            'base_price' => $basePrice,
            'sale_price' => null,
            'stock' => fake()->numberBetween(1, 50),
            'image_url' => 'https://picsum.photos/seed/'.fake()->unique()->uuid().'/600/600',
            'is_popular' => false,
            'is_new' => false,
            'is_active' => true,
        ];
    }

    /**
     * Produk sedang diskon (sale_price lebih kecil dari base_price).
     */
    public function onSale(): static
    {
        return $this->state(fn (array $attributes) => [
            'sale_price' => (int) round($attributes['base_price'] * 0.8),
        ]);
    }

    /**
     * Produk dengan stok habis.
     */
    public function outOfStock(): static
    {
        return $this->state(fn (array $attributes) => ['stock' => 0]);
    }

    /**
     * Produk nonaktif (tidak tampil di katalog).
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => ['is_active' => false]);
    }
}
