import { apiClient } from '../lib/axios';
import type {
  AdminOrder,
  AdminOrderQuery,
  AdminOrderStatus,
  AdminProduct,
  AdminProductQuery,
  AdminUser,
  LoginResponse,
  ProductPayload,
} from '../types/admin';
import type { PaginatedResponse } from './storeApi';

/** Buang parameter kosong agar tidak dikirim sebagai `?search=`. */
function cleanParams<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  ) as Partial<T>;
}

export const adminApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await apiClient.post<LoginResponse>('/admin/login', { email, password });
    return data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/admin/logout');
  },

  me: async (): Promise<AdminUser> => {
    const { data } = await apiClient.get<AdminUser>('/admin/me');
    return data;
  },

  getProducts: async (params: AdminProductQuery): Promise<PaginatedResponse<AdminProduct>> => {
    const { data } = await apiClient.get<PaginatedResponse<AdminProduct>>('/admin/products', {
      params: cleanParams(params),
    });
    return data;
  },

  getProduct: async (id: string): Promise<AdminProduct> => {
    const { data } = await apiClient.get<AdminProduct>(`/admin/products/${id}`);
    return data;
  },

  createProduct: async (payload: ProductPayload): Promise<AdminProduct> => {
    const { data } = await apiClient.post<AdminProduct>('/admin/products', payload);
    return data;
  },

  updateProduct: async (id: string, payload: ProductPayload): Promise<AdminProduct> => {
    const { data } = await apiClient.put<AdminProduct>(`/admin/products/${id}`, payload);
    return data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/products/${id}`);
  },

  getOrders: async (params: AdminOrderQuery): Promise<PaginatedResponse<AdminOrder>> => {
    const { data } = await apiClient.get<PaginatedResponse<AdminOrder>>('/admin/orders', {
      params: cleanParams(params),
    });
    return data;
  },

  getOrder: async (id: string): Promise<AdminOrder> => {
    const { data } = await apiClient.get<AdminOrder>(`/admin/orders/${id}`);
    return data;
  },

  updateOrderStatus: async (id: string, status: AdminOrderStatus): Promise<AdminOrder> => {
    const { data } = await apiClient.patch<AdminOrder>(`/admin/orders/${id}/status`, { status });
    return data;
  },
};
