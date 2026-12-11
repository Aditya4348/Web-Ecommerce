import { createContext } from 'react';
import type { CartItem, Product } from '../types';

export interface CartContextValue {
  items: CartItem[];
  /** Total unit semua item. */
  totalItems: number;
  /** Σ harga efektif × qty. */
  subtotal: number;
  /** Tambah ke cart, dibatasi stok. Mengembalikan jumlah yang benar-benar ditambahkan. */
  addItem: (product: Product, quantity?: number) => number;
  /** Set quantity absolut (1..stok). Quantity < 1 menghapus item. */
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  /** Perbarui stok produk di cart (mis. dari respons 409) dan potong quantity; stok 0 → item dihapus. */
  applyStockLimit: (productId: string, available: number) => void;
  clear: () => void;
  /** Quantity produk yang sudah ada di cart. */
  getQuantity: (productId: string) => number;
  /** Sisa stok yang masih bisa ditambahkan (stok − qty di cart). */
  getRemainingStock: (product: Product) => number;
}

export const CartContext = createContext<CartContextValue | null>(null);

export const CART_STORAGE_KEY = 'minishop-cart-v1';
