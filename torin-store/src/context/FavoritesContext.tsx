import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Product } from '../types';
import { FAVORITES_STORAGE_KEY, FavoritesContext, type FavoritesContextValue } from './favorites';

/** Favorit disimpan di localStorage (tanpa akun pembeli). */
function loadFavorites(): Product[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed)
      ? (parsed as Product[]).filter((product) => typeof product?.id === 'string' && typeof product?.name === 'string')
      : [];
  } catch {
    return [];
  }
}

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Product[]>(loadFavorites);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // localStorage diblokir: favorit tetap di memori
    }
  }, [favorites]);

  const isFavorite = useCallback(
    (productId: string) => favorites.some((product) => product.id === productId),
    [favorites],
  );

  const toggleFavorite = useCallback((product: Product) => {
    setFavorites((prev) =>
      prev.some((item) => item.id === product.id)
        ? prev.filter((item) => item.id !== product.id)
        : [product, ...prev],
    );
  }, []);

  const value = useMemo<FavoritesContextValue>(
    () => ({ favorites, isFavorite, toggleFavorite }),
    [favorites, isFavorite, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};
