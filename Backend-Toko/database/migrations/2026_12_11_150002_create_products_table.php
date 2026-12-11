<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('category_id')->constrained()->restrictOnDelete();
            $table->string('sku', 64)->unique();
            $table->string('name');
            $table->string('summary', 500)->nullable();
            $table->text('description')->nullable();
            $table->decimal('base_price', 12, 2);
            $table->decimal('sale_price', 12, 2)->nullable();
            $table->decimal('effective_price', 12, 2)->storedAs('COALESCE(sale_price, base_price)');
            $table->unsignedInteger('stock')->default(0);
            $table->string('image_url')->nullable();
            $table->boolean('is_popular')->default(false);
            $table->boolean('is_new')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            // Index mengikuti filter katalog di frontend (lihat GET /api/products)
            $table->index('name'); // search (prefix)
            $table->index(['is_active', 'category_id', 'effective_price']); // filter kategori + rentang/sort harga
            $table->index(['is_active', 'effective_price']); // rentang harga & sort price-asc/desc tanpa kategori
            $table->index(['is_active', 'stock']); // onlyInStock (stock > 0)
            $table->index(['is_active', 'is_popular', 'created_at']); // sort "featured"
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
