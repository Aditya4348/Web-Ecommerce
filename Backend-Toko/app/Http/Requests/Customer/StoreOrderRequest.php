<?php

namespace App\Http\Requests\Customer;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Payload checkout dari frontend (`CreateOrderPayload`, camelCase).
 * Harga tidak diterima dari client; dihitung ulang di server.
 */
class StoreOrderRequest extends FormRequest
{
    public const MAX_QUANTITY_PER_ITEM = 100;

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
            'customerName' => ['required', 'string', 'max:255'],
            'customerPhone' => ['required', 'string', 'regex:/^\+?[0-9\s\-]{8,20}$/'],
            'customerEmail' => ['nullable', 'email', 'max:255'],
            'shippingAddress' => ['required', 'string', 'max:1000'],
            'paymentMethod' => ['nullable', 'string', 'max:50'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.productId' => [
                'required', 'uuid',
                Rule::exists('products', 'id')->where('is_active', true)->whereNull('deleted_at'),
            ],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:'.self::MAX_QUANTITY_PER_ITEM],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'customerPhone.regex' => 'Nomor telepon tidak valid.',
            'items.*.productId.exists' => 'Produk tidak ditemukan atau tidak tersedia.',
        ];
    }

    /**
     * Item dengan produk yang sama digabung jumlahnya.
     *
     * @return array<string, int> productId => total quantity
     */
    public function mergedItems(): array
    {
        return collect($this->validated('items'))
            ->groupBy('productId')
            ->map(fn ($items): int => (int) $items->sum('quantity'))
            ->all();
    }
}
