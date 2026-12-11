import type { Product } from '../types';

/** Harga yang berlaku: harga diskon bila ada, selain itu harga dasar. */
export function getEffectivePrice(product: Pick<Product, 'sale_price' | 'base_price'>): number {
  return product.sale_price ?? product.base_price;
}
