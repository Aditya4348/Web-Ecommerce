<?php

namespace App\Http\Requests\Admin;

use App\Models\Product;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Mendukung PUT maupun PATCH: semua field `sometimes`, hanya yang dikirim yang diubah.
 */
class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $productId = $this->route('product');

        return [
            'category_id' => ['sometimes', 'required', 'uuid', 'exists:categories,id'],
            'sku' => ['sometimes', 'required', 'string', 'max:64', Rule::unique('products', 'sku')->ignore($productId)],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'summary' => ['sometimes', 'nullable', 'string', 'max:500'],
            'description' => ['sometimes', 'nullable', 'string', 'max:10000'],
            'base_price' => ['sometimes', 'required', 'numeric', 'min:0', 'max:9999999999'],
            'sale_price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'stock' => ['sometimes', 'required', 'integer', 'min:0', 'max:1000000'],
            'image_url' => ['sometimes', 'nullable', 'url', 'max:255'],
            'is_popular' => ['sometimes', 'boolean'],
            'is_new' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            ...StoreProductRequest::specificationRules(),
        ];
    }

    /**
     * sale_price dibandingkan dengan base_price hasil akhir (nilai baru atau yang tersimpan).
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->hasAny(['base_price', 'sale_price'])) {
                    return;
                }

                $product = Product::find($this->route('product'));
                $basePrice = $this->has('base_price') ? $this->input('base_price') : $product?->base_price;
                $salePrice = $this->has('sale_price') ? $this->input('sale_price') : $product?->sale_price;

                if ($salePrice !== null && $basePrice !== null && (float) $salePrice >= (float) $basePrice) {
                    $validator->errors()->add('sale_price', 'Harga diskon harus lebih kecil dari harga dasar.');
                }
            },
        ];
    }
}
