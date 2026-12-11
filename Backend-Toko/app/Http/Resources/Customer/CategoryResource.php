<?php

namespace App\Http\Resources\Customer;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Bentuk sesuai tipe `Category` di frontend.
 *
 * @mixin Category
 */
class CategoryResource extends JsonResource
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
            'name' => $this->name,
            'slug' => $this->slug,
            'icon_name' => $this->icon_name,
            'display_order' => $this->display_order,
            'is_active' => $this->is_active,
            'CategoryCount' => $this->whenCounted('products'),
        ];
    }
}
