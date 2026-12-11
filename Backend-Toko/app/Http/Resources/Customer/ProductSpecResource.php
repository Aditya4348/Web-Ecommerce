<?php

namespace App\Http\Resources\Customer;

use App\Models\ProductSpec;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Bentuk sesuai tipe `ProductSpec` di frontend.
 *
 * @mixin ProductSpec
 */
class ProductSpecResource extends JsonResource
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
            'product_id' => $this->product_id,
            'spec_label' => $this->spec_label,
            'spec_value' => $this->spec_value,
            'display_order' => $this->display_order,
        ];
    }
}
