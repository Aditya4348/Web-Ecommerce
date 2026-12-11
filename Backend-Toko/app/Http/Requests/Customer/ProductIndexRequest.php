<?php

namespace App\Http\Requests\Customer;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductIndexRequest extends FormRequest
{
    public const DEFAULT_LIMIT = 12;

    public const MAX_LIMIT = 100;

    /**
     * Endpoint katalog publik.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Query string dari axios mengirim boolean sebagai "true"/"false".
     */
    protected function prepareForValidation(): void
    {
        $onlyInStock = $this->input('onlyInStock');

        if (is_string($onlyInStock) && in_array(strtolower($onlyInStock), ['true', 'false'], true)) {
            $this->merge(['onlyInStock' => strtolower($onlyInStock) === 'true']);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:100'],
            'minPrice' => ['nullable', 'numeric', 'min:0'],
            'maxPrice' => ['nullable', 'numeric', 'min:0', Rule::when($this->filled('minPrice'), 'gte:minPrice')],
            'onlyInStock' => ['nullable', 'boolean'],
            'sortBy' => ['nullable', Rule::in(['featured', 'price-asc', 'price-desc'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:'.self::MAX_LIMIT],
        ];
    }
}
