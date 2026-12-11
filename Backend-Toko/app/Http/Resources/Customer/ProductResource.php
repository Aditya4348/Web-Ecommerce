<?php

namespace App\Http\Resources\Customer;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Bentuk sesuai tipe `Product` (list) dan `ProductDetail` (detail) di frontend.
 * `specifications` hanya muncul bila relasinya di-load (endpoint detail).
 *
 * @mixin Product
 */
class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'name' => $this->name,
            'summary' => $this->summary,
            'description' => $this->description,
            'base_price' => (float) $this->base_price,
            'sale_price' => $this->sale_price === null ? null : (float) $this->sale_price,
            'stock' => $this->stock,
            // Hanya ada bila query memakai withSoldCount() (katalog publik)
            'sold_count' => $this->whenHas('sold_count', fn ($value): int => (int) $value),
            'is_in_stock' => $this->is_in_stock,
            'is_popular' => $this->is_popular,
            'is_new' => $this->is_new,
            'category_id' => $this->category_id,
            'category' => CategoryResource::make($this->whenLoaded('category')),
            'images' => $this->imageList(),
            'specifications' => ProductSpecResource::collection($this->whenLoaded('specifications')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }

    /**
     * Galeri dari `product_images`; jika kosong, pakai `image_url` utama.
     *
     * @return list<array{id: ?string, image_url: string, display_order: int, is_primary: bool}>
     */
    private function imageList(): array
    {
        $images = $this->relationLoaded('images') ? $this->images : collect();

        if ($images->isEmpty()) {
            return $this->image_url
                ? [['id' => null, 'image_url' => $this->image_url, 'display_order' => 0, 'is_primary' => true]]
                : [];
        }

        return $images->map(fn (ProductImage $image): array => [
            'id' => $image->id,
            'image_url' => $image->image_url,
            'display_order' => $image->display_order,
            'is_primary' => $image->is_primary,
        ])->values()->all();
    }
}
