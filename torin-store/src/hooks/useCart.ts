import { useContext } from 'react';
import { CartContext, type CartContextValue } from '../context/cart';

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart harus dipakai di dalam <CartProvider>');
  }
  return context;
}
