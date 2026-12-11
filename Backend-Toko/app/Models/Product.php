<?php

namespace App\Models;

use App\OrderStatus;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'category_id', 'sku', 'name', 'summary', 'description', 'base_price', 'sale_price',
    'stock', 'image_url', 'is_popular', 'is_new', 'is_active',
])]
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'base_price' => 'decimal:2',
            'sale_price' => 'decimal:2',
            'effective_price' => 'decimal:2',
            'stock' => 'integer',
            'is_popular' => 'boolean',
            'is_new' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return HasMany<ProductImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('display_order');
    }

    /**
     * @return HasMany<ProductSpec, $this>
     */
    public function specifications(): HasMany
    {
        return $this->hasMany(ProductSpec::class)->orderBy('display_order');
    }

    /**
     * @return HasMany<OrderItem, $this>
     */
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * @return Attribute<bool, never>
     */
    protected function isInStock(): Attribute
    {
        return Attribute::get(fn (): bool => $this->stock > 0);
    }

    /**
     * Tambahkan `sold_count`: jumlah unit terjual dari order yang tidak dibatalkan.
     *
     * @param  Builder<Product>  $query
     */
    public function scopeWithSoldCount(Builder $query): void
    {
        $query->withSum(['orderItems as sold_count' => fn (Builder $itemQuery) => $itemQuery
            ->whereHas('order', fn (Builder $orderQuery) => $orderQuery->where('status', '!=', OrderStatus::Cancelled->value)),
        ], 'quantity');
    }

    /**
     * @param  Builder<Product>  $query
     */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }
}
