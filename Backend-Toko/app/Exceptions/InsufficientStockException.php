<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Http\JsonResponse;

/**
 * Dilempar saat quantity yang dipesan melebihi stok produk (checkout).
 */
class InsufficientStockException extends Exception
{
    /**
     * @param  array<int, array{productId: string, name: string, requested: int, available: int}>  $items
     */
    public function __construct(public readonly array $items = [])
    {
        parent::__construct('Stok tidak mencukupi untuk satu atau lebih produk.');
    }

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => $this->getMessage(),
            'errors' => ['stock' => $this->items],
        ], 409);
    }
}
