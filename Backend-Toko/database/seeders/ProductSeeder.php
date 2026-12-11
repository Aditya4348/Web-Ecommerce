<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductSpec;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Produk dummy. Stok sengaja bervariasi: ada yang habis (0) dan yang tinggal sedikit (1–2)
     * untuk menguji validasi stok di cart & checkout.
     *
     * @var list<array{category: string, sku: string, name: string, summary: string, base_price: int, sale_price: int|null, stock: int, is_popular: bool, is_new: bool, specs: array<string, string>}>
     */
    public const PRODUCTS = [
        [
            'category' => 'elektronik', 'sku' => 'ELK-001', 'name' => 'Headphone Wireless Noise Cancelling',
            'summary' => 'Headphone bluetooth dengan ANC dan baterai hingga 30 jam.',
            'base_price' => 1250000, 'sale_price' => 999000, 'stock' => 15, 'is_popular' => true, 'is_new' => false,
            'specs' => ['Konektivitas' => 'Bluetooth 5.3', 'Baterai' => 'Hingga 30 jam', 'Berat' => '250 gram', 'Garansi' => '1 tahun'],
        ],
        [
            'category' => 'elektronik', 'sku' => 'ELK-002', 'name' => 'Speaker Bluetooth Portable',
            'summary' => 'Speaker tahan air IPX7 dengan bass yang kuat.',
            'base_price' => 650000, 'sale_price' => null, 'stock' => 2, 'is_popular' => false, 'is_new' => true,
            'specs' => ['Daya' => '20 Watt', 'Ketahanan Air' => 'IPX7', 'Baterai' => 'Hingga 12 jam'],
        ],
        [
            'category' => 'elektronik', 'sku' => 'ELK-003', 'name' => 'Keyboard Mekanikal 75%',
            'summary' => 'Keyboard hot-swappable dengan switch linear dan lampu RGB.',
            'base_price' => 899000, 'sale_price' => 799000, 'stock' => 8, 'is_popular' => true, 'is_new' => true,
            'specs' => ['Layout' => '75% (84 tombol)', 'Switch' => 'Linear, hot-swappable', 'Koneksi' => 'USB-C & Bluetooth', 'Garansi' => '1 tahun'],
        ],
        [
            'category' => 'fashion-pria', 'sku' => 'FPR-001', 'name' => 'Kemeja Oxford Lengan Panjang',
            'summary' => 'Kemeja katun oxford untuk kerja maupun santai.',
            'base_price' => 289000, 'sale_price' => null, 'stock' => 25, 'is_popular' => false, 'is_new' => false,
            'specs' => ['Material' => '100% Katun Oxford', 'Fit' => 'Regular fit', 'Perawatan' => 'Cuci mesin, air dingin'],
        ],
        [
            'category' => 'fashion-pria', 'sku' => 'FPR-002', 'name' => 'Jaket Bomber Water Resistant',
            'summary' => 'Jaket ringan anti air dengan furing lembut.',
            'base_price' => 459000, 'sale_price' => 389000, 'stock' => 0, 'is_popular' => true, 'is_new' => false,
            'specs' => ['Material' => 'Nylon water resistant', 'Furing' => 'Polyester', 'Kantong' => '4 kantong', 'Perawatan' => 'Cuci tangan'],
        ],
        [
            'category' => 'fashion-pria', 'sku' => 'FPR-003', 'name' => 'Celana Chino Slim Fit',
            'summary' => 'Celana chino stretch yang nyaman dipakai seharian.',
            'base_price' => 329000, 'sale_price' => null, 'stock' => 18, 'is_popular' => false, 'is_new' => true,
            'specs' => ['Material' => 'Katun twill + 2% spandex', 'Fit' => 'Slim fit', 'Penutup' => 'Kancing & resleting'],
        ],
        [
            'category' => 'aksesoris', 'sku' => 'AKS-001', 'name' => 'Jam Tangan Analog Kulit',
            'summary' => 'Jam tangan klasik dengan tali kulit asli.',
            'base_price' => 749000, 'sale_price' => null, 'stock' => 1, 'is_popular' => true, 'is_new' => false,
            'specs' => ['Mesin' => 'Quartz Jepang', 'Diameter' => '40 mm', 'Tali' => 'Kulit sapi asli', 'Ketahanan Air' => '3 ATM', 'Garansi' => '2 tahun'],
        ],
        [
            'category' => 'aksesoris', 'sku' => 'AKS-002', 'name' => 'Tas Selempang Kanvas',
            'summary' => 'Tas selempang kanvas tebal dengan banyak kompartemen.',
            'base_price' => 199000, 'sale_price' => 159000, 'stock' => 30, 'is_popular' => false, 'is_new' => false,
            'specs' => ['Material' => 'Kanvas 16 oz', 'Dimensi' => '25 x 18 x 8 cm', 'Kompartemen' => '3 ruang'],
        ],
        [
            'category' => 'sepatu', 'sku' => 'SPT-001', 'name' => 'Sneakers Kanvas Low Top',
            'summary' => 'Sneakers kanvas klasik dengan sol karet anti slip.',
            'base_price' => 379000, 'sale_price' => null, 'stock' => 12, 'is_popular' => true, 'is_new' => false,
            'specs' => ['Material Atas' => 'Kanvas', 'Sol' => 'Karet vulkanisir', 'Berat' => '380 gram/pasang'],
        ],
        [
            'category' => 'sepatu', 'sku' => 'SPT-002', 'name' => 'Sepatu Lari Ringan',
            'summary' => 'Sepatu lari dengan bantalan responsif dan upper mesh.',
            'base_price' => 899000, 'sale_price' => 749000, 'stock' => 6, 'is_popular' => false, 'is_new' => true,
            'specs' => ['Upper' => 'Engineered mesh', 'Midsole' => 'EVA foam', 'Drop' => '8 mm', 'Berat' => '240 gram'],
        ],
        [
            'category' => 'perabot', 'sku' => 'PRB-001', 'name' => 'Meja Kerja Kayu Jati',
            'summary' => 'Meja kerja minimalis dari kayu jati solid.',
            'base_price' => 2450000, 'sale_price' => null, 'stock' => 4, 'is_popular' => false, 'is_new' => false,
            'specs' => ['Material' => 'Kayu jati solid', 'Dimensi' => '120 x 60 x 75 cm', 'Finishing' => 'Natural doff', 'Garansi' => '1 tahun'],
        ],
        [
            'category' => 'perabot', 'sku' => 'PRB-002', 'name' => 'Lampu Meja LED Dimmable',
            'summary' => 'Lampu meja LED dengan 3 mode warna dan pengatur terang.',
            'base_price' => 279000, 'sale_price' => 229000, 'stock' => 0, 'is_popular' => false, 'is_new' => true,
            'specs' => ['Daya' => '8 Watt', 'Mode Cahaya' => '3 warna, 5 tingkat terang', 'Port' => 'USB-C'],
        ],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categoryIds = Category::pluck('id', 'slug');

        foreach (self::PRODUCTS as $data) {
            $product = Product::updateOrCreate(
                ['sku' => $data['sku']],
                [
                    'category_id' => $categoryIds[$data['category']],
                    'name' => $data['name'],
                    'summary' => $data['summary'],
                    'description' => $data['summary'].' Produk original dengan kualitas terjamin dan siap dikirim ke seluruh Indonesia.',
                    'base_price' => $data['base_price'],
                    'sale_price' => $data['sale_price'],
                    'stock' => $data['stock'],
                    'image_url' => 'https://picsum.photos/seed/'.strtolower($data['sku']).'/600/600',
                    'is_popular' => $data['is_popular'],
                    'is_new' => $data['is_new'],
                    'is_active' => true,
                ],
            );

            $product->specifications()->delete();

            $order = 1;
            foreach ($data['specs'] as $label => $value) {
                ProductSpec::factory()->for($product)->create([
                    'spec_label' => $label,
                    'spec_value' => $value,
                    'display_order' => $order++,
                ]);
            }
        }
    }
}
