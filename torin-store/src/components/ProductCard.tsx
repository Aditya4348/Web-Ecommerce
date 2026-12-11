import React, { useState } from 'react';
import { Check, Heart, ImageOff, ShoppingCart } from 'lucide-react';
import type { Product } from '../types';
import { formatRupiah } from '../utils/formatters';
import { getEffectivePrice } from '../utils/pricing';
import { useCart } from '../hooks/useCart';
import { useFavorites } from '../hooks/useFavorites';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onSelectProduct?: (product: Product) => void;
  layout?: 'grid' | 'list';
}

/** Badge dari data nyata: diskon (sale_price), terlaris (is_popular), baru (is_new). */
function getBadge(product: Product): { label: string; className: string } | null {
  if (product.sale_price !== null && product.base_price > 0) {
    const percent = Math.round(((product.base_price - product.sale_price) / product.base_price) * 100);
    if (percent > 0) return { label: `-${percent}%`, className: 'bg-red-500 text-white' };
  }
  if (product.is_popular) return { label: 'Terlaris', className: 'bg-primary text-white' };
  if (product.is_new) return { label: 'Baru', className: 'bg-emerald-500 text-white' };
  return null;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onSelectProduct, layout = 'grid' }) => {
  const [isAdded, setIsAdded] = useState(false);
  const { getRemainingStock } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const remainingStock = getRemainingStock(product);
  const canAdd = product.stock > 0 && remainingStock > 0;
  const liked = isFavorite(product.id);
  const badge = getBadge(product);
  const image = product.images?.[0]?.image_url;
  const soldCount = product.sold_count ?? 0;
  const isList = layout === 'list';

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canAdd) return;
    onAddToCart(product);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(product);
  };

  return (
    <article
      onClick={() => onSelectProduct?.(product)}
      className={`@container group relative bg-surface rounded-2xl border border-line overflow-hidden hover:shadow-xl hover:shadow-ink/5 hover:border-primary/30 transition-all duration-300 cursor-pointer text-left ${
        isList ? 'flex' : 'flex flex-col'
      }`}
    >
      <div className={`relative bg-canvas overflow-hidden shrink-0 ${isList ? 'w-32 sm:w-44 aspect-square' : 'aspect-4/3'}`}>
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${product.stock <= 0 ? 'grayscale-[60%] opacity-70' : ''}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-line" aria-label="Tidak ada gambar">
            <ImageOff className="w-8 h-8" />
          </div>
        )}

        {badge && (
          <span className={`absolute top-2.5 left-2.5 @[210px]:top-3 @[210px]:left-3 px-2 @[210px]:px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-sm ${badge.className}`}>
            {badge.label}
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute inset-x-3 bottom-3 rounded-lg bg-ink/80 py-1.5 text-center text-[11px] font-semibold text-white">
            Stok habis
          </span>
        )}
        <button
          type="button"
          onClick={handleFavorite}
          aria-pressed={liked}
          aria-label={liked ? 'Hapus dari favorit' : 'Tambah ke favorit'}
          className="absolute top-2.5 right-2.5 @[210px]:top-3 @[210px]:right-3 w-8 h-8 @[210px]:w-9 @[210px]:h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm hover:scale-110 transition-transform cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : 'text-ink'}`} />
        </button>
      </div>

      <div className={`@container flex flex-col flex-1 min-w-0 ${isList ? 'p-3 sm:p-5' : 'p-3 @[210px]:p-4'}`}>
        <p className="text-[11px] font-medium text-muted truncate">{product.category?.name}</p>
        <h3 className="mt-1 text-[13px] @[180px]:text-sm font-semibold text-ink leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        {isList && product.description && (
          <p className="mt-1.5 text-xs text-muted line-clamp-2">{product.summary ?? product.description}</p>
        )}
        <p className="mt-1.5 text-[11px] text-muted">
          {soldCount > 0 ? `${soldCount} terjual` : 'Belum ada penjualan'}
          {product.stock > 0 && product.stock <= 5 && <span className="text-amber-600 whitespace-nowrap"> · Sisa {product.stock}</span>}
        </p>

        {/* Kolom sempit: harga di atas, tombol lebar di bawah. Kolom lebar: berdampingan. */}
        <div className="mt-auto pt-3 flex flex-col gap-2 @[200px]:flex-row @[200px]:items-end @[200px]:justify-between">
          <div className="min-w-0">
            <p className={`text-sm @[200px]:text-base font-bold whitespace-nowrap ${product.sale_price !== null ? 'text-primary' : 'text-ink'}`}>
              {formatRupiah(getEffectivePrice(product))}
            </p>
            {product.sale_price !== null && (
              <p className="text-[11px] text-muted line-through whitespace-nowrap">{formatRupiah(product.base_price)}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!canAdd}
            aria-label={isAdded ? 'Sudah masuk keranjang' : 'Tambah ke keranjang'}
            title={product.stock <= 0 ? 'Stok habis' : remainingStock <= 0 ? 'Semua stok sudah ada di keranjang' : 'Tambah ke keranjang'}
            className={`shrink-0 w-full h-9 gap-1.5 @[200px]:w-10 @[200px]:h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              !canAdd
                ? 'bg-canvas text-muted/60 cursor-not-allowed'
                : isAdded
                  ? 'bg-emerald-500 text-white'
                  : 'bg-primary text-white shadow-md shadow-primary/25 hover:bg-primary-hover active:scale-95'
            }`}
          >
            {isAdded ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
            <span className="text-xs font-semibold @[200px]:hidden">
              {isAdded ? 'Masuk' : !canAdd ? (product.stock <= 0 ? 'Habis' : 'Maks. stok') : 'Keranjang'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};
