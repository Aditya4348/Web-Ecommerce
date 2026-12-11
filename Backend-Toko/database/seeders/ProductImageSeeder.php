<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Database\Seeder;

class ProductImageSeeder extends Seeder
{
    /**
     * Jumlah gambar galeri per produk.
     */
    public const IMAGES_PER_PRODUCT = 3;

    /**
     * Galeri gambar untuk setiap produk.
     * Gambar pertama sama dengan `image_url` produk dan ditandai sebagai utama.
     * Aman dijalankan berulang: galeri lama setiap produk diganti.
     */
    public function run(): void
    {
        Product::query()->each(function (Product $product): void {
            $product->images()->delete();

            $seed = strtolower($product->sku);

            for ($order = 1; $order <= self::IMAGES_PER_PRODUCT; $order++) {
                ProductImage::factory()->for($product)->create([
                    'image_url' => $order === 1 && $product->image_url
                        ? $product->image_url
                        : "https://picsum.photos/seed/{$seed}-{$order}/600/600",
                    'display_order' => $order,
                    'is_primary' => $order === 1,
                ]);
            }
        });
    }
}
