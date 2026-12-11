<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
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
        return [
            'category_id' => ['required', 'uuid', 'exists:categories,id'],
            'sku' => ['nullable', 'string', 'max:64', 'unique:products,sku'], // kosong → dibuat otomatis
            'name' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:10000'],
            'base_price' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'sale_price' => ['nullable', 'numeric', 'min:0', 'lt:base_price'],
            'stock' => ['required', 'integer', 'min:0', 'max:1000000'],
            'image_url' => ['nullable', 'url', 'max:255'],
            'is_popular' => ['sometimes', 'boolean'],
            'is_new' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            ...self::specificationRules(),
        ];
    }

    /**
     * Aturan validasi spesifikasi (dipakai juga oleh UpdateProductRequest).
     *
     * @return array<string, array<int, string>>
     */
    public static function specificationRules(): array
    {
        return [
            'specifications' => ['sometimes', 'array', 'max:30'],
            'specifications.*.spec_label' => ['required', 'string', 'max:100'],
            'specifications.*.spec_value' => ['required', 'string', 'max:255'],
            'specifications.*.display_order' => ['sometimes', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'sale_price.lt' => 'Harga diskon harus lebih kecil dari harga dasar.',
        ];
    }
}
