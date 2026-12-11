// 1. Category (mendukung versi ringkas di list & lengkap di detail)
export interface Category {
  id: string;
  name: string;
  icon_name: string;
  display_order?: number;
  is_active?: boolean;
  CategoryCount?: number;
}

// 2. ProductImage (mendukung versi ringkas di list & lengkap di detail)
export interface ProductImage {
  image_url: string;
  id?: string;
  product_id?: string;
  display_order?: number;
  is_primary?: boolean;
}

// 3. ProductSpec (sesuai key "specifications" di JSON)
export interface ProductSpec {
  id: string;
  product_id: string;
  spec_label: string;
  spec_value: string;
  display_order: number;
}

// 5. Base Product (untuk response endpoint "Product All")
export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  summary?: string | null;
  base_price: number;
  sale_price: number | null; // null jika produk sedang tidak diskon
  stock: number;
  is_in_stock: boolean;
  is_popular: boolean;
  is_new: boolean;
  category_id?: string;
  category: Category;
  images: ProductImage[];

  // Properti tambahan jika suatu saat ditambahkan di backend
  rating?: number;
  reviewsCount?: number;
}

// 6. ProductDetail (extends Product untuk response endpoint "Product Detail")
export interface ProductDetail extends Product {
  category_id: string;
  summary: string;
  created_at: string;
  updated_at: string;
  specifications: ProductSpec[]; // Diperbaiki dari "specs" menjadi "specifications"
}

// 7. View Model untuk kebutuhan UI Component
export interface ProductDetailView {
  id: string;
  sku: string;
  name: string;
  category: Category;
  price: number;
  originalPrice?: number;
  image: string;
  gallery: string[];
  isNew: boolean;
  rating?: number;
  reviewsCount?: number;
  description: string;
  fullDescription?: string;
  inStock: boolean;
  specifications: { label: string; value: string }[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface FilterState {
  searchQuery: string;
  selectedCategory: string;
  minPrice: number;
  maxPrice: number;
  onlyInStock: boolean;
  sortBy: "featured" | "price-asc" | "price-desc";
}

// Response POST /api/orders & GET /api/orders/{orderNumber} (camelCase dari backend)
export interface OrderItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus = 'pending' | 'paid' | 'cancelled';

export interface Order {
  orderNumber: string;
  customerName: string;
  paymentMethod: string | null;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  total: number;
  createdAt: string;
}
