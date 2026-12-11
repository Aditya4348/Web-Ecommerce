# Dokumentasi Basis Data: MiniShop (Torin Store)

Skema basis data untuk backend **Laravel** di folder `Backend-Toko/`. Sumber kebenaran adalah file migration di `Backend-Toko/database/migrations/`; dokumen ini merangkumnya.

* **Engine:** SQLite (default lokal). Skema kompatibel dengan MySQL/PostgreSQL.
* **Checkout:** *guest checkout*, pembeli tidak perlu akun; data kontak & alamat disimpan langsung di `orders`.
* **Stok:** dihitung **per produk** (tidak ada varian warna/ukuran).
* **Spesifikasi:** pasangan label–nilai per produk (`product_specs`), tampil di tab "Spesifikasi".
* **Snapshot harga:** `order_items` menyalin nama & harga produk saat checkout, sehingga riwayat order tidak berubah walau produk diedit/dihapus.
* **ID:** UUID untuk semua tabel toko; `users` memakai ID bawaan Laravel (bigint).

---

## 1. Diagram Hubungan Entitas (ERD)

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : "mengelompokkan"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "memiliki galeri"
    PRODUCTS ||--o{ PRODUCT_SPECS : "memiliki spesifikasi"
    PRODUCTS ||--o{ ORDER_ITEMS : "dipesan sebagai"
    ORDERS ||--|{ ORDER_ITEMS : "berisi"

    CATEGORIES {
        uuid id PK
        string name
        string slug UK
        string icon_name
        int display_order
        bool is_active
    }

    PRODUCTS {
        uuid id PK
        uuid category_id FK
        string sku UK
        string name
        string summary
        text description
        decimal base_price
        decimal sale_price
        decimal effective_price "generated"
        int stock
        string image_url
        bool is_popular
        bool is_new
        bool is_active
        timestamp deleted_at "soft delete"
    }

    PRODUCT_IMAGES {
        uuid id PK
        uuid product_id FK
        string image_url
        int display_order
        bool is_primary
    }

    PRODUCT_SPECS {
        uuid id PK
        uuid product_id FK
        string spec_label
        string spec_value
        int display_order
    }

    ORDERS {
        uuid id PK
        string order_number UK
        string customer_name
        string customer_phone
        string customer_email
        text shipping_address
        string payment_method
        decimal subtotal
        decimal total
        string status
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        string product_name
        decimal unit_price
        int quantity
        decimal line_total
    }
```

---

## 2. Kamus Data

Semua tabel di bawah memiliki `created_at` dan `updated_at`.

### 2.1. `categories`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID, PK | |
| `name` | VARCHAR | Nama kategori (mis. "Elektronik & Audio") |
| `slug` | VARCHAR, UNIQUE | Dipakai juga sebagai filter (`?category=elektronik`) |
| `icon_name` | VARCHAR, NULL | Nama ikon lucide di frontend (`Laptop`, `Shirt`, `Watch`, `Footprints`, `Armchair`) |
| `display_order` | INT UNSIGNED, default 0 | Urutan tampil |
| `is_active` | BOOLEAN, default true | Kategori nonaktif tidak tampil di katalog |

### 2.2. `products`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID, PK | |
| `category_id` | UUID, FK → `categories.id` | `ON DELETE RESTRICT` (kategori berisi produk tidak bisa dihapus) |
| `sku` | VARCHAR(64), UNIQUE | Kode produk |
| `name` | VARCHAR | Nama produk |
| `summary` | VARCHAR(500), NULL | Deskripsi singkat |
| `description` | TEXT, NULL | Deskripsi lengkap |
| `base_price` | DECIMAL(12,2) | Harga normal |
| `sale_price` | DECIMAL(12,2), NULL | Harga diskon; NULL = tidak diskon. Harus lebih kecil dari `base_price` (divalidasi di API) |
| `effective_price` | DECIMAL(12,2), **generated (stored)** | `COALESCE(sale_price, base_price)`, harga yang berlaku untuk filter, sort, dan checkout |
| `stock` | INT UNSIGNED, default 0 | Stok tersedia; berkurang saat checkout, kembali saat order dibatalkan |
| `image_url` | VARCHAR, NULL | Gambar utama (fallback bila tidak ada galeri) |
| `is_popular` | BOOLEAN, default false | Diprioritaskan pada urutan "Koleksi Utama" |
| `is_new` | BOOLEAN, default false | Label "Baru" |
| `is_active` | BOOLEAN, default true | Produk nonaktif tidak tampil & tidak bisa di-checkout |
| `deleted_at` | TIMESTAMP, NULL | Soft delete; riwayat order tetap utuh |

### 2.3. `product_images` *(opsional, galeri)*
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID, PK | |
| `product_id` | UUID, FK → `products.id` | `ON DELETE CASCADE` |
| `image_url` | VARCHAR | URL gambar |
| `display_order` | INT UNSIGNED, default 0 | Urutan galeri |
| `is_primary` | BOOLEAN, default false | Gambar utama galeri |

### 2.4. `product_specs`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID, PK | |
| `product_id` | UUID, FK → `products.id` | `ON DELETE CASCADE` |
| `spec_label` | VARCHAR(100) | Mis. "Material", "Berat", "Garansi" |
| `spec_value` | VARCHAR(255) | Mis. "100% Katun", "250 gram" |
| `display_order` | INT UNSIGNED, default 0 | Urutan tampil |

### 2.5. `orders` (Guest Checkout)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID, PK | |
| `order_number` | VARCHAR(32), UNIQUE | Format acak `ORD-YYYYMMDD-XXXXXXXX` (tidak berurutan agar tidak mudah ditebak) |
| `customer_name` | VARCHAR | Nama pembeli |
| `customer_phone` | VARCHAR(32) | Nomor telepon |
| `customer_email` | VARCHAR, NULL | Email (opsional) |
| `shipping_address` | TEXT | Alamat pengiriman |
| `payment_method` | VARCHAR(50), NULL | Default `cod` (tanpa payment gateway) |
| `subtotal` | DECIMAL(12,2) | Jumlah seluruh `line_total` |
| `total` | DECIMAL(12,2) | Sama dengan subtotal (ongkir gratis) |
| `status` | VARCHAR(20), default `pending`, INDEX | `pending` / `paid` / `cancelled` (enum `App\OrderStatus`) |

### 2.6. `order_items`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID, PK | |
| `order_id` | UUID, FK → `orders.id` | `ON DELETE CASCADE` |
| `product_id` | UUID, FK → `products.id` | `ON DELETE RESTRICT` (produk yang pernah dipesan hanya bisa di-soft delete) |
| `product_name` | VARCHAR | Snapshot nama produk |
| `unit_price` | DECIMAL(12,2) | Snapshot harga efektif saat checkout (dihitung di server) |
| `quantity` | INT UNSIGNED | Jumlah dibeli |
| `line_total` | DECIMAL(12,2) | `unit_price × quantity` |

### 2.7. `users` (admin)
Tabel bawaan Laravel ditambah kolom `is_admin` (BOOLEAN, default false). Hanya user dengan `is_admin = true` yang bisa mengakses `/api/admin/*`. Token login disimpan di `personal_access_tokens` (Laravel Sanctum).

---

## 3. Index

Index disesuaikan dengan filter katalog di frontend (`GET /api/products`).

| Tabel | Index | Untuk |
|---|---|---|
| `products` | `(name)` | Pencarian nama (awalan) |
| `products` | `(is_active, category_id, effective_price)` | Filter kategori + rentang/urut harga |
| `products` | `(is_active, effective_price)` | Rentang harga & urut `price-asc` / `price-desc` |
| `products` | `(is_active, stock)` | Filter "hanya yang tersedia" |
| `products` | `(is_active, is_popular, created_at)` | Urutan "Koleksi Utama" (`featured`) |
| `categories` | `(is_active, display_order)` | Daftar kategori aktif terurut |
| `orders` | `(status)` | Filter status di admin |

Kolom UNIQUE (`categories.slug`, `products.sku`, `orders.order_number`) otomatis ter-index.

---

## 4. Aturan Bisnis Terkait Data

* **Checkout** (`POST /api/orders`) berjalan dalam satu transaksi: produk dikunci (`lockForUpdate`), stok dicek, harga diambil dari `effective_price`, order & item dibuat, lalu `stock` dikurangi. Jika stok kurang, tidak ada data yang berubah (HTTP 409).
* **Pembatalan order** oleh admin mengembalikan `stock` setiap item (juga untuk produk yang sudah di-soft delete). Order yang sudah `cancelled` tidak bisa diubah lagi.
* **Hapus produk** oleh admin adalah soft delete: produk hilang dari katalog, tetapi tetap terbaca dari `order_items`.

---

## 5. Seed Data

`php artisan migrate:fresh --seed` mengisi:
* 5 kategori,
* 12 produk (stok bervariasi, termasuk stok 0 dan stok 1–2, sebagian sedang diskon), masing-masing 3–5 spesifikasi dan galeri 3 gambar (`ProductImageSeeder`, gambar pertama = gambar utama),
* 1 akun admin dari `ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env`.
