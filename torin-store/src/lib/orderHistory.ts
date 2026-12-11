import type { Order } from '../types';

/** Riwayat nomor pesanan di perangkat ini, untuk halaman Lacak Pesanan (tanpa akun). */
export interface OrderHistoryEntry {
  orderNumber: string;
  total: number;
  itemCount: number;
  createdAt: string;
}

const STORAGE_KEY = 'minishop-orders-v1';
const MAX_ENTRIES = 20;

export function getOrderHistory(): OrderHistoryEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed)
      ? (parsed as OrderHistoryEntry[]).filter((entry) => typeof entry?.orderNumber === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveOrderToHistory(order: Order) {
  const entry: OrderHistoryEntry = {
    orderNumber: order.orderNumber,
    total: order.total,
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    createdAt: order.createdAt,
  };
  const next = [entry, ...getOrderHistory().filter((e) => e.orderNumber !== order.orderNumber)].slice(0, MAX_ENTRIES);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // abaikan
  }
}
