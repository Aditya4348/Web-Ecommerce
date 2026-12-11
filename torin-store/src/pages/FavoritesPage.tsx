import React from 'react';
import { Link } from 'react-router';
import { Heart } from 'lucide-react';
import type { Product } from '../types';
import { useFavorites } from '../hooks/useFavorites';
import { ProductCard } from '../components/ProductCard';

interface FavoritesPageProps {
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

/** Produk favorit yang disimpan di perangkat ini. */
export const FavoritesPage: React.FC<FavoritesPageProps> = ({ onAddToCart, onSelectProduct }) => {
  const { favorites } = useFavorites();

  return (
    <div className="space-y-6 text-left">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Favorit</h1>
        <p className="text-sm text-muted">Produk yang Anda simpan di perangkat ini.</p>
      </div>

      {favorites.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface py-16 px-6 text-center space-y-3">
          <Heart className="w-10 h-10 mx-auto text-muted" />
          <h2 className="text-sm font-bold text-ink">Belum ada produk favorit</h2>
          <p className="text-xs text-muted">Ketuk ikon hati pada produk untuk menyimpannya di sini.</p>
          <Link to="/" className="inline-flex h-10 items-center px-5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover">
            Jelajahi katalog
          </Link>
        </div>
      ) : (
        <>
          <p className="text-xs text-muted">Harga dan stok diperbarui saat Anda membuka detail produk.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {favorites.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onSelectProduct={onSelectProduct} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
