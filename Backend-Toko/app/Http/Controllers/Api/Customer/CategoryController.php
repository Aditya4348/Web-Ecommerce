<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Http\Resources\Customer\CategoryResource;
use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    /**
     * Kategori aktif terurut, beserta jumlah produk aktif di dalamnya.
     */
    public function index(): AnonymousResourceCollection
    {
        $categories = Category::active()
            ->withCount(['products' => fn (Builder $query) => $query->where('is_active', true)])
            ->orderBy('display_order')
            ->orderBy('name')
            ->get();

        return CategoryResource::collection($categories);
    }
}
