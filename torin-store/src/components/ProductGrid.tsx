import React, { useState } from 'react';
import { LayoutGrid, List, PackageSearch } from 'lucide-react';
import type { Product } from '../types';
import { ProductCard } from './ProductCard';

interface PageMeta {
  total: number;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface ProductGridProps {
  products: Product[];
  meta?: PageMeta;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  meta,
  onPageChange,
  onResetFilters,
  onAddToCart,
  onSelectProduct,
}) => {
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const toggleClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
      active ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-ink'
    }`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted text-left">
          Menampilkan <strong className="text-ink">{meta?.total ?? products.length}</strong> produk
        </p>
        <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1" role="group" aria-label="Tampilan produk">
          <button type="button" onClick={() => setLayout('grid')} aria-pressed={layout === 'grid'} className={toggleClass(layout === 'grid')}>
            <LayoutGrid className="w-4 h-4" /> <span className="hidden sm:inline">Grid</span>
          </button>
          <button type="button" onClick={() => setLayout('list')} aria-pressed={layout === 'list'} className={toggleClass(layout === 'list')}>
            <List className="w-4 h-4" /> <span className="hidden sm:inline">List</span>
          </button>
        </div>
      </div>

      {products.length > 0 ? (
        <div className={layout === 'grid' ? 'grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5' : 'flex flex-col gap-3'}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              layout={layout}
              onAddToCart={onAddToCart}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-surface py-16 px-6 text-center space-y-3">
          <PackageSearch className="w-10 h-10 mx-auto text-muted" />
          <h3 className="text-sm font-bold text-ink">Produk tidak ditemukan</h3>
          <p className="text-xs text-muted">Coba ubah kata kunci atau reset filter.</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex h-10 items-center px-5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover cursor-pointer"
          >
            Reset filter
          </button>
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2 pt-2" aria-label="Halaman produk">
          <button
            type="button"
            onClick={() => onPageChange(meta.page - 1)}
            disabled={!meta.hasPrevPage}
            className="h-10 px-4 rounded-xl border border-line bg-surface text-xs font-semibold text-ink disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer hover:border-primary/40"
          >
            Sebelumnya
          </button>
          <span className="text-xs text-muted px-2">
            Halaman {meta.page} dari {meta.totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(meta.page + 1)}
            disabled={!meta.hasNextPage}
            className="h-10 px-4 rounded-xl border border-line bg-surface text-xs font-semibold text-ink disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer hover:border-primary/40"
          >
            Berikutnya
          </button>
        </nav>
      )}
    </div>
  );
};
