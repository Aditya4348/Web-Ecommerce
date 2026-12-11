<?php

namespace App\Http\Resources\Admin;

use App\Http\Resources\Customer\ProductResource as CustomerProductResource;
use App\Models\Product;
use Illuminate\Http\Request;

/**
 * Bentuk sama dengan versi customer, ditambah field khusus admin.
 *
 * @mixin Product
 */
class ProductResource extends CustomerProductResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'image_url' => $this->image_url,
            'is_active' => $this->is_active,
            'deleted_at' => $this->deleted_at?->toISOString(),
        ];
    }
}
