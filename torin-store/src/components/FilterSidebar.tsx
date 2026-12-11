import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { Category, FilterState } from '../types';
import { formatRupiah } from '../utils/formatters';
import { PRICE_LIMIT } from '../utils/catalog';

interface FilterSidebarProps {
  categories: Category[];
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
}

const selectClass =
  'w-full h-11 rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 cursor-pointer';

export const FilterSidebar: React.FC<FilterSidebarProps> = ({ categories, filters, onFilterChange, onResetFilters }) => {
  const isFiltered =
    filters.selectedCategory !== 'all' ||
    filters.maxPrice < PRICE_LIMIT ||
    filters.onlyInStock ||
    filters.sortBy !== 'featured' ||
    filters.searchQuery !== '';

  return (
    <aside className="w-full rounded-2xl border border-line bg-surface p-5 space-y-6 text-left lg:sticky lg:top-24">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="w-4 h-4 text-ink" />
        <h2 className="text-sm font-bold text-ink">Filter Produk</h2>
      </div>

      <div className="space-y-2">
        <label htmlFor="filter-category" className="block text-xs font-semibold text-ink">Kategori</label>
        <select
          id="filter-category"
          value={filters.selectedCategory}
          onChange={(e) => onFilterChange({ selectedCategory: e.target.value })}
          className={selectClass}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="filter-price" className="text-xs font-semibold text-ink">Harga maksimal</label>
          <span className="text-xs font-semibold text-primary">
            {filters.maxPrice >= PRICE_LIMIT ? 'Semua harga' : formatRupiah(filters.maxPrice)}
          </span>
        </div>
        <input
          id="filter-price"
          type="range"
          min={100_000}
          max={PRICE_LIMIT}
          step={50_000}
          value={filters.maxPrice}
          onChange={(e) => onFilterChange({ maxPrice: Number(e.target.value) })}
          className="w-full accent-primary cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-muted">
          <span>{formatRupiah(100_000)}</span>
          <span>{formatRupiah(PRICE_LIMIT)}+</span>
        </div>
      </div>

      <label className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-3 cursor-pointer">
        <span className="text-xs font-semibold text-ink">Hanya stok tersedia</span>
        <input
          type="checkbox"
          checked={filters.onlyInStock}
          onChange={(e) => onFilterChange({ onlyInStock: e.target.checked })}
          className="w-4 h-4 accent-primary cursor-pointer"
        />
      </label>

      <div className="space-y-2">
        <label htmlFor="filter-sort" className="block text-xs font-semibold text-ink">Urutkan</label>
        <select
          id="filter-sort"
          value={filters.sortBy}
          onChange={(e) => onFilterChange({ sortBy: e.target.value as FilterState['sortBy'] })}
          className={selectClass}
        >
          <option value="featured">Unggulan</option>
          <option value="price-asc">Harga terendah</option>
          <option value="price-desc">Harga tertinggi</option>
        </select>
      </div>

      <button
        type="button"
        onClick={onResetFilters}
        disabled={!isFiltered}
        className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-primary-soft text-primary text-sm font-semibold hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" /> Reset Filter
      </button>
    </aside>
  );
};
