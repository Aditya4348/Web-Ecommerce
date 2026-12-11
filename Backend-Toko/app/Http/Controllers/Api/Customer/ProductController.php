<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\ProductIndexRequest;
use App\Http\Resources\Customer\ProductResource;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    /**
     * Katalog produk aktif dengan search, filter, sort, dan pagination.
     * Format response mengikuti `PaginatedResponse` di frontend.
     */
    public function index(ProductIndexRequest $request): JsonResponse
    {
        $limit = $request->integer('limit', ProductIndexRequest::DEFAULT_LIMIT);

        $products = Product::active()
            ->with(['category', 'images'])
            ->when($request->filled('search'), function (Builder $query) use ($request) {
                // Escape wildcard dengan '!' (portabel di SQLite/MySQL/PostgreSQL)
                $term = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $request->string('search')->trim()->value());
                $query->whereRaw("name LIKE ? ESCAPE '!'", ["%{$term}%"]);
            })
            ->when($request->filled('category'), function (Builder $query) use ($request) {
                $category = $request->string('category')->value();
                $query->whereHas('category', fn (Builder $categoryQuery) => $categoryQuery
                    ->where(Str::isUuid($category) ? 'id' : 'slug', $category));
            })
            ->when($request->filled('minPrice'), fn (Builder $query) => $query->where('effective_price', '>=', $request->float('minPrice')))
            ->when($request->filled('maxPrice'), fn (Builder $query) => $query->where('effective_price', '<=', $request->float('maxPrice')))
            ->when($request->boolean('onlyInStock'), fn (Builder $query) => $query->where('stock', '>', 0))
            ->tap(fn (Builder $query) => $this->applySort($query, $request->input('sortBy', 'featured')))
            ->paginate($limit)
            ->withQueryString();

        return response()->json([
            'data' => ProductResource::collection($products->getCollection())->resolve($request),
            'meta' => [
                'total' => $products->total(),
                'page' => $products->currentPage(),
                'limit' => $products->perPage(),
                'totalPages' => $products->lastPage(),
                'hasNextPage' => $products->hasMorePages(),
                'hasPrevPage' => $products->currentPage() > 1,
            ],
        ]);
    }

    /**
     * Detail produk aktif beserta kategori, galeri, dan spesifikasi.
     */
    public function show(string $product): ProductResource
    {
        $product = Product::active()
            ->with(['category', 'images', 'specifications'])
            ->findOrFail($product);

        return ProductResource::make($product);
    }

    /**
     * @param  Builder<Product>  $query
     */
    private function applySort(Builder $query, string $sortBy): void
    {
        match ($sortBy) {
            'price-asc' => $query->orderBy('effective_price')->orderBy('name'),
            'price-desc' => $query->orderByDesc('effective_price')->orderBy('name'),
            default => $query->orderByDesc('is_popular')->orderByDesc('created_at')->orderBy('name'),
        };
    }
}
