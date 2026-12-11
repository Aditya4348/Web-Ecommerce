<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Kategori katalog. `icon_name` harus cocok dengan ikon di CategoryBar frontend.
     *
     * @var list<array{name: string, slug: string, icon_name: string}>
     */
    public const CATEGORIES = [
        ['name' => 'Elektronik & Audio', 'slug' => 'elektronik', 'icon_name' => 'Laptop'],
        ['name' => 'Pakaian Pria', 'slug' => 'fashion-pria', 'icon_name' => 'Shirt'],
        ['name' => 'Aksesoris & Jam', 'slug' => 'aksesoris', 'icon_name' => 'Watch'],
        ['name' => 'Alas Kaki', 'slug' => 'sepatu', 'icon_name' => 'Footprints'],
        ['name' => 'Interior & Meja', 'slug' => 'perabot', 'icon_name' => 'Armchair'],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (self::CATEGORIES as $order => $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                [
                    'name' => $category['name'],
                    'icon_name' => $category['icon_name'],
                    'display_order' => $order + 1,
                    'is_active' => true,
                ],
            );
        }
    }
}
