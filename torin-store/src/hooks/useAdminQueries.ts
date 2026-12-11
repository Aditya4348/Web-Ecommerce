import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../services/adminApi';
import type { AdminOrderQuery, AdminOrderStatus, AdminProductQuery, ProductPayload } from '../types/admin';
import { storeKeys } from './useStoreQueries';

export const adminKeys = {
  all: ['admin'] as const,
  me: () => [...adminKeys.all, 'me'] as const,
  products: (params?: AdminProductQuery) => [...adminKeys.all, 'products', params ?? {}] as const,
  product: (id: string) => [...adminKeys.all, 'product', id] as const,
  orders: (params?: AdminOrderQuery) => [...adminKeys.all, 'orders', params ?? {}] as const,
  order: (id: string) => [...adminKeys.all, 'order', id] as const,
};

export function useAdminMeQuery(enabled: boolean) {
  return useQuery({ queryKey: adminKeys.me(), queryFn: adminApi.me, enabled, retry: false });
}

export function useAdminProductsQuery(params: AdminProductQuery) {
  return useQuery({
    queryKey: adminKeys.products(params),
    queryFn: () => adminApi.getProducts(params),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}

export function useAdminProductQuery(id: string) {
  return useQuery({
    queryKey: adminKeys.product(id),
    queryFn: () => adminApi.getProduct(id),
    enabled: Boolean(id),
    staleTime: 0,
  });
}

/** Setelah produk berubah: segarkan data admin dan katalog toko. */
function useInvalidateProducts() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: [...adminKeys.all, 'products'] });
    qc.invalidateQueries({ queryKey: [...adminKeys.all, 'product'] });
    qc.invalidateQueries({ queryKey: storeKeys.all });
  };
}

export function useSaveProductMutation(id?: string) {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: (payload: ProductPayload) =>
      id ? adminApi.updateProduct(id, payload) : adminApi.createProduct(payload),
    onSuccess: invalidate,
  });
}

export function useDeleteProductMutation() {
  const invalidate = useInvalidateProducts();
  return useMutation({ mutationFn: adminApi.deleteProduct, onSuccess: invalidate });
}

export function useAdminOrdersQuery(params: AdminOrderQuery) {
  return useQuery({
    queryKey: adminKeys.orders(params),
    queryFn: () => adminApi.getOrders(params),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}

export function useAdminOrderQuery(id: string) {
  return useQuery({
    queryKey: adminKeys.order(id),
    queryFn: () => adminApi.getOrder(id),
    enabled: Boolean(id),
    staleTime: 0,
  });
}

export function useUpdateOrderStatusMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status: AdminOrderStatus) => adminApi.updateOrderStatus(id, status),
    onSuccess: (order) => {
      qc.setQueryData(adminKeys.order(id), (prev: typeof order | undefined) => ({ ...prev, ...order }));
      qc.invalidateQueries({ queryKey: [...adminKeys.all, 'orders'] });
      // Pembatalan mengembalikan stok
      qc.invalidateQueries({ queryKey: [...adminKeys.all, 'products'] });
      qc.invalidateQueries({ queryKey: storeKeys.all });
    },
  });
}
