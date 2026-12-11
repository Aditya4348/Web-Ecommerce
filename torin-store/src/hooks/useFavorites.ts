import { useContext } from 'react';
import { FavoritesContext, type FavoritesContextValue } from '../context/favorites';

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites harus dipakai di dalam <FavoritesProvider>');
  }
  return context;
}
