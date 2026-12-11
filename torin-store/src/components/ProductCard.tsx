import React, { useState } from "react";
import { Plus, Check, Heart, Star, ImageOff } from "lucide-react";
import type { Product } from "../types";
import { formatRupiah } from "../utils/formatters";
import { useCart } from "../hooks/useCart";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onSelectProduct?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onSelectProduct,
}) => {

  const [isLiked, setIsLiked] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const { getRemainingStock } = useCart();
  const remainingStock = getRemainingStock(product);
  const canAdd = product.stock > 0 && remainingStock > 0;

  const discountPercent = product.sale_price !== null && product.base_price
    ? Math.round(
        ((product.base_price - product.sale_price) / product.base_price) * 100,
      )
    : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canAdd) return;
    onAddToCart(product);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
  };

  return (
    <div
      onClick={() => onSelectProduct?.(product)}
      className="group relative bg-white rounded-2xl border border-neutral-200/80 overflow-hidden flex flex-col hover:shadow-lg hover:shadow-neutral-900/5 hover:border-neutral-300 transition-all duration-300 cursor-pointer"
    >
      {/* Top Image Container */}
      <div className="relative aspect-4/3 bg-neutral-100 overflow-hidden">
        {product.images?.[0]?.image_url ? (
          <img
            src={product.images[0].image_url}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-300" aria-label="Tidak ada gambar">
            <ImageOff className="w-8 h-8" />
          </div>
        )}

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start z-10 pointer-events-none">
          {discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-neutral-900 text-white shadow-xs">
              -{discountPercent}%
            </span>
          )}
          {product.is_new && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-800 text-white shadow-xs">
              Baru
            </span>
          )}
          {product.is_popular && !product.is_new && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-700 text-white shadow-xs">
              Favorit
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-neutral-600 hover:text-rose-600 hover:bg-white shadow-xs transition-colors z-10 cursor-pointer"
          aria-label="Simpan ke Wishlist"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isLiked ? "fill-rose-500 text-rose-500" : ""
            }`}
          />
        </button>

        {/* Out of stock overlay */}
        {!product.is_in_stock && (
          <div className="absolute inset-0 bg-neutral-950/40 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-semibold tracking-wide">
              Stok Habis
            </span>
          </div>
        )}
      </div>

      {/* Product Content Details */}
      <div className="p-4 flex-1 flex flex-col justify-between text-left">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-xs mb-1.5">
            {product.category && (
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                {product.category.name}
              </span>
            )}
            <div className="flex items-center gap-1 text-neutral-600 font-medium">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-mono text-xs">{product.rating}</span>
              <span className="text-neutral-400 text-[10px]">
                ({product.reviewsCount})
              </span>
            </div>
          </div>

          {/* Product Name */}
          <h3 className="text-sm font-semibold text-neutral-900 line-clamp-2 group-hover:text-neutral-700 transition-colors leading-snug">
            {product.name}
          </h3>

          <p className="text-xs text-neutral-500 line-clamp-1 mt-1 font-normal">
            {product.description}
          </p>
        </div>

        {/* Price & Add to Cart button */}
        <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-neutral-950 font-mono tracking-tight">
              {formatRupiah(product.sale_price ?? product.base_price)}
            </div>
            {product.sale_price !== null && product.base_price > 0 && (
              <div className="text-[11px] text-neutral-400 line-through font-mono">
                {formatRupiah(product.base_price)}
              </div>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={!canAdd}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
              !canAdd
                ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                : isAdded
                  ? "bg-emerald-600 text-white scale-95 shadow-sm"
                  : "bg-neutral-950 text-white hover:bg-neutral-800 active:scale-95 shadow-xs"
            }`}
            title={
              product.stock <= 0
                ? "Stok habis"
                : remainingStock <= 0
                  ? "Semua stok sudah ada di keranjang"
                  : "Tambah ke Keranjang"
            }
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-3" />
                <span className="hidden sm:inline">Masuk</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">Beli</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
