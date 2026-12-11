<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProductIndexRequest;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Http\Resources\Admin\ProductResource;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    /**
     * Semua produk (aktif & nonaktif) dengan pencarian nama/SKU dan filter.
     */
    public function index(ProductIndexRequest $request): JsonResponse
    {
        $products = Product::query()
            ->with('category')
            ->when($request->filled('search'), function (Builder $query) use ($request) {
                $term = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $request->string('search')->trim()->value());
                $query->where(fn (Builder $searchQuery) => $searchQuery
                    ->whereRaw("name LIKE ? ESCAPE '!'", ["%{$term}%"])
                    ->orWhereRaw("sku LIKE ? ESCAPE '!'", ["%{$term}%"]));
            })
            ->when($request->filled('category_id'), fn (Builder $query) => $query->where('category_id', $request->input('category_id')))
            ->when($request->filled('status'), fn (Builder $query) => $query->where('is_active', $request->input('status') === 'active'))
            ->latest()
            ->paginate($request->integer('limit', ProductIndexRequest::DEFAULT_LIMIT))
            ->withQueryString();

        return $this->paginatedResponse($products, ProductResource::class, $request);
    }

    /**
     * Buat produk beserta spesifikasinya.
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = DB::transaction(function () use ($request): Product {
            $attributes = $request->safe()->except('specifications');

            if (blank($attributes['sku'] ?? null)) {
                $attributes['sku'] = $this->generateSku(Category::findOrFail($attributes['category_id']));
            }

            $product = Product::create($attributes);
            $this->syncSpecifications($product, $request->validated('specifications', []));

            return $product;
        });

        return ProductResource::make($this->loadDetail($product))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Detail produk (termasuk yang nonaktif).
     */
    public function show(string $product): ProductResource
    {
        return ProductResource::make($this->loadDetail(Product::findOrFail($product)));
    }

    /**
     * Ubah produk; spesifikasi diganti seluruhnya bila field `specifications` dikirim.
     */
    public function update(UpdateProductRequest $request, string $product): ProductResource
    {
        $product = Product::findOrFail($product);

        DB::transaction(function () use ($request, $product): void {
            $product->update($request->safe()->except('specifications'));

            if ($request->has('specifications')) {
                $this->syncSpecifications($product, $request->validated('specifications', []));
            }
        });

        return ProductResource::make($this->loadDetail($product->refresh()));
    }

    /**
     * Soft delete produk (riwayat order tetap utuh).
     */
    public function destroy(string $product): Response
    {
        Product::findOrFail($product)->delete();

        return response()->noContent();
    }

    /**
     * @param  list<array{spec_label: string, spec_value: string, display_order?: int}>  $specifications
     */
    private function syncSpecifications(Product $product, array $specifications): void
    {
        $product->specifications()->delete();

        foreach (array_values($specifications) as $index => $specification) {
            $product->specifications()->create([
                'spec_label' => $specification['spec_label'],
                'spec_value' => $specification['spec_value'],
                'display_order' => $specification['display_order'] ?? $index + 1,
            ]);
        }
    }

    /**
     * SKU otomatis: 3 huruf dari slug kategori + nomor urut, mis. `ELE-004`.
     * Produk yang sudah di-soft delete ikut dihitung agar SKU lama tidak dipakai ulang.
     */
    private function generateSku(Category $category): string
    {
        $prefix = Str::upper(Str::substr(preg_replace('/[^a-z]/i', '', $category->slug) ?: 'PRD', 0, 3));
        $number = Product::withTrashed()->where('sku', 'like', "{$prefix}-%")->count() + 1;

        do {
            $sku = sprintf('%s-%03d', $prefix, $number++);
        } while (Product::withTrashed()->where('sku', $sku)->exists());

        return $sku;
    }

    private function loadDetail(Product $product): Product
    {
        return $product->load(['category', 'images', 'specifications']);
    }
}
