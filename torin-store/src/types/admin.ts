import type { Product, ProductSpec } from './index';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
}

export interface LoginResponse {
  token: string;
  token_type: 'Bearer';
  user: AdminUser;
}

/** Response `Admin\ProductResource` (bentuk customer + field khusus admin). */
export interface AdminProduct extends Product {
  summary: string | null;
  description: string;
  image_url: string | null;
  is_active: boolean;
  deleted_at: string | null;
  specifications?: ProductSpec[];
  created_at: string;
  updated_at: string;
}

export interface ProductSpecInput {
  spec_label: string;
  spec_value: string;
  display_order?: number;
}

export interface ProductPayload {
  category_id: string;
  /** null saat tambah produk → dibuat otomatis di backend. */
  sku: string | null;
  name: string;
  summary: string | null;
  description: string | null;
  base_price: number;
  sale_price: number | null;
  stock: number;
  image_url: string | null;
  is_active: boolean;
  is_popular: boolean;
  is_new: boolean;
  specifications: ProductSpecInput[];
}

export type AdminOrderStatus = 'pending' | 'paid' | 'cancelled';

export interface AdminOrderItem {
  id: string;
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface AdminOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: string;
  payment_method: string | null;
  subtotal: number;
  total: number;
  status: AdminOrderStatus;
  items_count?: number;
  items?: AdminOrderItem[];
  created_at: string;
  updated_at: string;
}

export interface AdminProductQuery {
  search?: string;
  category_id?: string;
  status?: 'active' | 'inactive';
  page?: number;
  limit?: number;
}

export interface AdminOrderQuery {
  search?: string;
  status?: AdminOrderStatus;
  page?: number;
  limit?: number;
}
