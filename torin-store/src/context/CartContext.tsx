import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '../types';
import { getEffectivePrice } from '../utils/pricing';
import { CART_STORAGE_KEY, CartContext, type CartContextValue } from './cart';

interface StoredCartItem {
  productId: string;
  product: Product;
  quantity: number;
}

/** Baca cart dari localStorage; data rusak/tidak valid diabaikan. */
function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return (parsed as StoredCartItem[])
      .filter(
        (item) =>
          item &&
          typeof item.productId === 'string' &&
          item.product?.id === item.productId &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0,
      )
      .map((item) => ({
        product: item.product,
        quantity: Math.min(item.quantity, Math.max(item.product.stock ?? 0, 0)),
      }))
      .filter((item) => item.quantity > 0);
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  try {
    const stored: StoredCartItem[] = items.map((item) => ({
      productId: item.product.id,
      product: item.product,
      quantity: item.quantity,
    }));
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // localStorage penuh / diblokir: cart tetap jalan di memori
  }
}

const clampToStock = (quantity: number, stock: number) => Math.max(0, Math.min(quantity, stock));

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  // Sinkronkan ke localStorage (bonus PDF 1.5: cart tidak hilang saat refresh)
  useEffect(() => {
    saveCart(items);
  }, [items]);

  const getQuantity = useCallback(
    (productId: string) => items.find((item) => item.product.id === productId)?.quantity ?? 0,
    [items],
  );

  const getRemainingStock = useCallback(
    (product: Product) => Math.max(0, product.stock - getQuantity(product.id)),
    [getQuantity],
  );

  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      const current = items.find((item) => item.product.id === product.id)?.quantity ?? 0;
      const next = clampToStock(current + quantity, product.stock);
      const added = next - current;
      if (added <= 0) return 0;

      setItems((prev) =>
        current > 0
          ? prev.map((item) => (item.product.id === product.id ? { product, quantity: next } : item))
          : [...prev, { product, quantity: next }],
      );
      return added;
    },
    [items],
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: clampToStock(quantity, item.product.stock) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const applyStockLimit = useCallback((productId: string, available: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? {
                product: { ...item.product, stock: available, is_in_stock: available > 0 },
                quantity: clampToStock(item.quantity, available),
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + getEffectivePrice(item.product) * item.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      applyStockLimit,
      clear,
      getQuantity,
      getRemainingStock,
    }),
    [items, addItem, updateQuantity, removeItem, applyStockLimit, clear, getQuantity, getRemainingStock],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
