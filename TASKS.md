# MiniShop — Task Pengerjaan

Study Case: **"MiniShop" — Product Catalog & Cart**
- Frontend: `torin-store/` (React 19 + Vite + Tailwind + React Query)
- Backend: `Backend-Toko/` (Laravel 13, PHP 8.3, SQLite)

## Asumsi
- Stok dihitung **per produk** (tanpa varian).
- Produk punya **spesifikasi** (label–nilai) yang tampil di tab "Spesifikasi" halaman detail.
- Admin login memakai **token Sanctum**; pembeli tidak perlu login.
- ID memakai **UUID** (sesuai tipe `id: string` di frontend).

## Struktur Folder Backend (pemisahan Customer/Publik vs Admin)
| Jenis | Customer / Publik | Admin |
|---|---|---|
| Controller | `app/Http/Controllers/Api/Customer/` | `app/Http/Controllers/Api/Admin/` |
| Resource | `app/Http/Resources/Customer/` | `app/Http/Resources/Admin/` |
| Request | `app/Http/Requests/Customer/` | `app/Http/Requests/Admin/` |

Endpoint publik (Sprint 2–3) memakai folder `Customer`; endpoint `/api/admin/*` (Sprint 4) memakai folder `Admin`.

## Kondisi Awal Backend
Laravel masih instalasi baru: hanya model `User` + migration bawaan, belum ada `routes/api.php`, Sanctum, maupun tabel produk.

---

# TASK FRONTEND

### FE-1. Hapus Floating AI Chat
- [x] Hapus `src/components/FloatingAiChat.tsx` dan pemakaiannya di `App.tsx`.
- [x] Hapus `askAssistant`, `ChatRequestMessage`, `ChatResponse` di `src/services/storeApi.ts`.
- [x] Hapus `ChatMessage` di `src/types/index.ts`.
- [x] Hapus `react-markdown` dari `package.json` jika tidak dipakai di tempat lain.

**Selesai jika:** `npm run lint` dan `npm run build` lolos, tidak ada lagi pemanggilan `/chat`.

### FE-2. Hapus Varian Produk
- [x] Hapus tipe `ProductVariant` serta `variants`/`colors` di `src/types/index.ts`.
- [x] Hapus `selectedVariant` di `CreateOrderPayload` (`src/services/storeApi.ts`).
- [x] Hapus pilihan warna & ukuran (state, helper `getAvailableSizes`, JSX) di `src/components/ProductDetail.tsx`.
- [x] Spesifikasi (`ProductSpec`, tab "Spesifikasi") **dipertahankan**.
- [x] Perbarui `DOKUMENTASI_DATABASE.md` (masih memuat `product_variants` & `selected_variant`).

**Selesai jika:** `npm run lint` dan `npm run build` lolos, tidak ada lagi referensi varian.

### FE-3. Koneksi ke Backend Laravel & Sinkron Tipe
- [x] Ubah `.env.example` (dan `.env` lokal) → `VITE_API_BASE_URL=http://localhost:8000/api`; ganti fallback `http://localhost:3000/api` di `src/lib/axios.ts`; hapus komentar "NestJS".
- [x] Tambah `stock: number`, `summary?`, `category_id?` di tipe `Product` (`src/types/index.ts`) sesuai `ProductResource` backend.
- [x] Tambah tipe `Order` & `OrderItem` sesuai response `POST /api/orders` (camelCase): `{ orderNumber, customerName, paymentMethod, status, items: [{ productId, productName, unitPrice, quantity, lineTotal }], subtotal, total, createdAt }`.
- [x] Hapus `src/data/dummyData.ts` & fallback `?? CATEGORIES` di `App.tsx`; tampilkan state loading/error/kosong dari React Query.
- [x] Hapus `console.log` di `ProductDetail.tsx`.

**Selesai jika:** katalog, filter, dan detail produk tampil dari data Laravel (`php artisan serve` + `npm run dev`) tanpa error di console.

### FE-4. Cart (PDF 1.3)
- [x] Pindahkan state cart dari `App.tsx` ke `CartContext` (`src/context/CartContext.tsx`, konteks di `src/context/cart.ts`) + hook `useCart()` (`src/hooks/useCart.ts`): `addItem`, `updateQuantity`, `removeItem`, `clear`, `totalItems`, `subtotal`.
- [x] **Validasi stok:** quantity tidak boleh melebihi `product.stock` — saat add to cart (list & detail), tombol `+` di cart, dan counter quantity di `ProductDetail`; tampilkan pesan "Stok tersisa N".
- [x] Produk stok 0 tidak bisa ditambahkan (tombol disabled).
- [x] Kalkulasi otomatis: `harga efektif × qty` per item dan subtotal (harga efektif = `sale_price ?? base_price`), dipusatkan di satu helper `getEffectivePrice()`.
- [x] *(Bonus PDF 1.5)* Persist cart di `localStorage` (simpan `productId`, snapshot produk, `quantity`); muat ulang saat refresh.

**Selesai jika:** add/update/remove berjalan, total benar, qty tidak bisa melewati stok, cart tetap ada setelah refresh.

### FE-5. Checkout & Halaman "Order Berhasil" (PDF 1.4)
- [x] Tambah routing (`react-router`): `/` katalog, `/products/:id` detail, `/checkout`, `/orders/:orderNumber`, `/admin/*`.
- [x] Tombol "Checkout" di `CartDrawer` → halaman `/checkout` (ganti `alert()` yang sekarang).
- [x] Form checkout: `customerName`, `customerPhone`, `customerEmail` (opsional), `shippingAddress`, `paymentMethod`; validasi dasar di client.
- [x] Submit via `useCreateOrderMutation` → `POST /api/orders` (kirim hanya `productId` & `quantity`).
- [x] Tangani error: **409** stok kurang → tampilkan item `errors.stock` (requested vs available) & sesuaikan qty di cart; **422** → tampilkan error per field.
- [x] Sukses → kosongkan cart, invalidate query produk (stok berubah), arahkan ke `/orders/:orderNumber`.
- [x] Halaman "Order berhasil": ringkasan dari `GET /api/orders/{orderNumber}` (nomor order, item, qty, harga, total) — tetap tampil saat di-refresh.

**Selesai jika:** checkout membuat order di database, stok produk berkurang, dan halaman konfirmasi menampilkan ringkasan order.

### FE-6. Admin Panel (PDF 1.2)
- [x] Halaman `/admin/login` → `POST /api/admin/login`; simpan token (sessionStorage) dan pasang header `Authorization: Bearer` lewat interceptor axios; respon 401 → logout & ke halaman login.
- [x] Guard route `/admin/*` (redirect ke login bila belum ada token); tombol logout → `POST /api/admin/logout`.
- [x] `adminApi` di `src/services/adminApi.ts` + hooks React Query (products & orders).
- [x] **Produk:** tabel list (cari nama/SKU, filter kategori & status, pagination) → `GET /api/admin/products`.
- [x] **Tambah/Edit produk:** form (kategori, SKU, nama, ringkasan, deskripsi, harga dasar, harga diskon, stok, URL gambar, aktif/populer/baru) + editor spesifikasi dinamis (tambah/hapus baris label–nilai) → `POST` / `PUT /api/admin/products/{id}`; tampilkan error 422 per field.
- [x] **Hapus produk** dengan dialog konfirmasi → `DELETE /api/admin/products/{id}`.
- [x] **Order:** list (filter status, cari nomor order/nama, pagination) → `GET /api/admin/orders`; detail order + item → `GET /api/admin/orders/{id}`.
- [x] *(Opsional)* Ubah status order (pending/paid/cancelled) → `PATCH /api/admin/orders/{id}/status`.

**Selesai jika:** admin bisa login, tambah/edit/hapus produk (termasuk spesifikasi), serta melihat list & detail order.

### FE-7. Responsive & Pengecekan Akhir
- [x] Cek tampilan mobile/tablet untuk katalog, detail, cart, checkout, konfirmasi, dan admin (tabel admin bisa scroll horizontal di mobile).
- [x] `npm run lint` & `npm run build` lolos.
- [x] Perbarui `torin-store/README.md` (masih template Vite): cara menjalankan, env, dan halaman yang tersedia.

---

# TASK BACKEND

## Sprint 1 — Fondasi & Database

### BE-1.1 Setup API
- [x] `php artisan install:api` (membuat `routes/api.php` + memasang Sanctum).
- [x] Atur CORS untuk origin frontend (`http://localhost:5173`) via `config/cors.php` / env `FRONTEND_URL`.
- [x] Semua error dalam format JSON (`bootstrap/app.php`): 422 validasi, 404 tidak ditemukan, 401 belum login, 409 stok tidak cukup.
- [x] Endpoint `GET /api/health` → `{ "status": "ok" }`.

**Selesai jika:** health check jalan dan request dari frontend tidak terblokir CORS.

### BE-1.2 Migration & Model

| Tabel | Kolom |
|---|---|
| `categories` | uuid id, name, slug (unique), icon_name, display_order, is_active, timestamps |
| `products` | uuid id, category_id (FK), sku (unique), name, summary, description, base_price (decimal), sale_price (nullable), effective_price (generated: `COALESCE(sale_price, base_price)`), stock (unsigned int), image_url, is_popular, is_new, is_active, timestamps, softDeletes |
| `product_images` *(opsional)* | uuid id, product_id (FK), image_url, display_order, is_primary |
| `product_specs` | uuid id, product_id (FK, cascade on delete), spec_label, spec_value, display_order, timestamps |
| `orders` | uuid id, order_number (unique, mis. `ORD-20261211-0001`), customer_name, customer_phone, customer_email (nullable), shipping_address, payment_method, subtotal, total, status (`pending`/`paid`/`cancelled`), timestamps |
| `order_items` | uuid id, order_id (FK), product_id (FK), product_name, unit_price, quantity, line_total *(nama & harga disalin saat order dibuat)* |
| `users` | tambah kolom `is_admin` (boolean) |

- [x] Buat migration semua tabel di atas.
- [x] Index sesuai filter frontend: `products(name)`, `(is_active, category_id, effective_price)`, `(is_active, effective_price)`, `(is_active, stock)`, `(is_active, is_popular, created_at)`; `categories(is_active, display_order)`.
- [x] Model memakai `HasUuids`, relasi, dan `casts` (harga & boolean).

**Selesai jika:** `php artisan migrate:fresh` di SQLite lolos tanpa error.

### BE-1.3 Factory & Seeder
- [x] `CategorySeeder`: 4–5 kategori.
- [x] `ProductSeeder`: 10–15 produk, gambar URL dummy (mis. picsum), stok bervariasi — minimal 1 produk stok 0 dan 1 produk stok kecil (1–2).
- [x] Setiap produk diberi 3–5 spesifikasi (mis. Material, Berat, Dimensi, Garansi) lewat `ProductSpecFactory`.
- [x] `ProductImageSeeder`: galeri 3 gambar per produk (urut `display_order`, gambar pertama `is_primary` = `image_url` produk).
- [x] `AdminSeeder`: 1 akun admin, kredensial dari `.env` (didokumentasikan di `.env.example`), bukan hardcode.

**Selesai jika:** setelah `migrate:fresh --seed` katalog langsung berisi data.

---

## Sprint 2 — API Katalog (Publik)

### BE-2.1 `GET /api/categories`
- [x] Hanya kategori aktif, urut `display_order`, dengan jumlah produk (`withCount`).
- [x] Bentuk response sesuai tipe `Category` di frontend.

### BE-2.2 `GET /api/products`
- [x] Parameter: `search` (nama), `category` (id/slug), `minPrice`, `maxPrice`, `onlyInStock`, `sortBy` (`featured`/`price-asc`/`price-desc`), `page`, `limit`.
- [x] Filter & sort harga memakai harga efektif `COALESCE(sale_price, base_price)`.
- [x] Validasi lewat FormRequest `ProductIndexRequest`.
- [x] Response **sama dengan `PaginatedResponse` frontend**:
  ```json
  { "data": [], "meta": { "total": 0, "page": 1, "limit": 12, "totalPages": 0, "hasNextPage": false, "hasPrevPage": false } }
  ```
  (berbeda dari pagination bawaan Laravel → buat helper/Resource Collection sendiri)
- [x] Setiap produk berisi `stock` (angka) dan `is_in_stock`.

### BE-2.3 `GET /api/products/{id}`
- [x] Detail produk + kategori + gambar + **`specifications`** (urut `display_order`); 404 jika tidak ada/tidak aktif.
- [x] Bentuk tiap spesifikasi sesuai tipe `ProductSpec` frontend: `{ id, product_id, spec_label, spec_value, display_order }`.
- [x] Pakai API Resource (`ProductResource`, `CategoryResource`, `ProductSpecResource`).
- [x] Endpoint list (`GET /api/products`) **tidak** memuat spesifikasi agar ringan.

**Selesai jika:** setiap kombinasi filter memberi hasil benar (Feature test).

---

## Sprint 3 — Checkout & Order (Paling Penting)

### BE-3.1 `POST /api/orders`
- [x] Validasi `StoreOrderRequest`: data pembeli wajib, `items` array min 1, `productId` harus ada, `quantity` ≥ 1; produk duplikat digabung jumlahnya.
- [x] Logika di `OrderService::checkout()`:
  1. `DB::transaction(...)`
  2. Ambil produk dengan `lockForUpdate()` (cegah stok minus saat checkout bersamaan).
  3. Cek `quantity <= stock` per item; jika kurang → **409/422** dengan detail `{ productId, requested, available }`.
  4. **Harga dihitung ulang di server**, jangan percaya harga dari client.
  5. Buat `orders` + `order_items`, lalu `decrement('stock', qty)`.
- [x] Response 201 berisi ringkasan order (nomor order, item, total) untuk halaman "Order berhasil".

### BE-3.2 `GET /api/orders/{order_number}` (publik)
- [x] Menampilkan ulang ringkasan order (mis. setelah refresh halaman konfirmasi).

**Selesai jika:** Feature test untuk: checkout sukses (stok berkurang), stok kurang (ditolak & stok tidak berubah), produk tidak ada, dan perhitungan total.

---

## Sprint 4 — Admin

### BE-4.1 Auth Admin
- [x] `POST /api/admin/login` → token Sanctum; `POST /api/admin/logout`; `GET /api/admin/me`.
- [x] Middleware `admin` (cek `is_admin`); semua `/api/admin/*` memakai `auth:sanctum` + `admin`.

### BE-4.2 CRUD Produk
- [x] `GET /api/admin/products` (termasuk nonaktif), `POST`, `GET {id}`, `PUT/PATCH {id}`, `DELETE {id}` (soft delete).
- [x] Validasi `StoreProductRequest` / `UpdateProductRequest`: sku unik, harga ≥ 0, `sale_price` < `base_price`, stok ≥ 0, `category_id` harus ada.
- [x] Spesifikasi dikirim bersama produk saat create/update: `specifications: [{ spec_label, spec_value, display_order? }]`; saat update, daftar spesifikasi lama diganti (sync) di dalam transaksi.
- [x] Validasi spesifikasi: `specifications` array opsional, `spec_label` & `spec_value` wajib string maks 100/255.
- [ ] *(Opsional)* CRUD kategori. *(belum dikerjakan)*

### BE-4.3 Order (Admin)
- [x] `GET /api/admin/orders`: filter status, cari nomor order/nama pembeli, pagination.
- [x] `GET /api/admin/orders/{id}`: detail order + item.
- [x] *(Opsional)* `PATCH /api/admin/orders/{id}/status`; jika dibatalkan, stok dikembalikan dalam transaksi.

**Selesai jika:** tanpa token → 401, bukan admin → 403, CRUD berjalan sesuai aturan validasi.

---

## Sprint 5 — Testing, Dokumentasi, Deploy

- [ ] **BE-5.1 Testing:** Feature test semua endpoint (fokus checkout & stok), `php artisan test`, rapikan dengan Pint.
- [ ] **BE-5.2 README.md:** overview, tech stack + alasan, cara menjalankan (`composer install`, salin `.env`, `key:generate`, `migrate --seed`), tabel endpoint + contoh request/response, known limitations.
- [ ] **BE-5.3 AI_USAGE.md:** AI tools yang dipakai + 1–2 contoh prompt bagian krusial (checkout & pengurangan stok).
- [ ] **BE-5.4 *(Nilai plus)*:** deploy backend (Railway/Render) dan frontend (Vercel).

---

## Ringkasan Endpoint

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/health` | Publik |
| GET | `/api/categories` | Publik |
| GET | `/api/products` | Publik |
| GET | `/api/products/{id}` | Publik |
| POST | `/api/orders` | Publik |
| GET | `/api/orders/{order_number}` | Publik |
| POST | `/api/admin/login` | Publik |
| POST | `/api/admin/logout` | Admin |
| GET | `/api/admin/me` | Admin |
| GET / POST | `/api/admin/products` | Admin |
| GET / PUT / PATCH / DELETE | `/api/admin/products/{id}` | Admin |
| GET | `/api/admin/orders` | Admin |
| GET | `/api/admin/orders/{id}` | Admin |
| PATCH | `/api/admin/orders/{id}/status` | Admin |

## Urutan Pengerjaan
1. Sprint 1 → 2: katalog di frontend bisa langsung memakai data dari Laravel.
2. Sprint 3: bagian yang paling dinilai, kerjakan sebelum admin.
3. Sprint 4 → 5.

### Frontend
1. FE-3 (koneksi API) → FE-4 (cart + validasi stok) → FE-5 (checkout + konfirmasi): alur utama yang dinilai PDF.
2. FE-6 (admin panel).
3. FE-7 (responsive, lint/build, README) sebelum Sprint 5 (dokumentasi & deploy).
