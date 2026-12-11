import { createContext } from 'react';
import type { Product } from '../types';

export interface FavoritesContextValue {
  favorites: Product[];
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (product: Product) => void;
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export const FAVORITES_STORAGE_KEY = 'minishop-favorites-v1';
