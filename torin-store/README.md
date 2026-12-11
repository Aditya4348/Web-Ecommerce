# MiniShop — Frontend (torin-store)

Frontend toko online **MiniShop**: katalog produk, keranjang, checkout tanpa login, dan panel admin. Data diambil dari backend Laravel di folder [`../Backend-Toko`](../Backend-Toko).

## Tech Stack

| Teknologi | Fungsi |
|---|---|
| React 19 + TypeScript | UI dan type safety |
| Vite | Dev server dan build |
| Tailwind CSS 4 | Styling responsive |
| TanStack React Query | Fetch, cache, dan invalidasi data API |
| React Router 7 | Routing halaman |
| Axios | HTTP client (interceptor token admin & error API) |
| lucide-react | Ikon |

## Menjalankan Secara Lokal

Prasyarat: Node.js 20+ dan backend Laravel sudah berjalan (lihat README di `Backend-Toko`).

```bash
# 1. Install dependency
npm install

# 2. Siapkan env (opsional, default sudah http://localhost:8000/api)
cp .env.example .env

# 3. Jalankan dev server → http://localhost:5173
npm run dev
```

Backend (terminal terpisah, di folder `Backend-Toko`):

```bash
php artisan migrate --seed
php artisan serve        # http://localhost:8000
```

### Environment

| Variabel | Default | Keterangan |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Base URL API Laravel |

Origin frontend harus diizinkan di backend lewat `FRONTEND_URL` (default `http://localhost:5173`).

### Script

| Perintah | Keterangan |
|---|---|
| `npm run dev` | Dev server dengan hot reload |
| `npm run build` | Type-check (`tsc -b`) lalu build produksi ke `dist/` |
| `npm run preview` | Menjalankan hasil build |
| `npm run lint` | ESLint |

### Docker

Image produksi (build Vite + Nginx dengan fallback SPA) ada di `Dockerfile`. Cara termudah menjalankan frontend + backend sekaligus: `docker compose up --build` dari root repository (lihat [README utama](../README.md)).

## Halaman

### Toko (publik)

| Route | Halaman |
|---|---|
| `/` | Katalog: cari nama, filter kategori, rentang harga, hanya yang tersedia, urutkan, pagination dari API |
| `/products/:id` | Detail produk: galeri, harga, stok, spesifikasi, tambah ke keranjang |
| `/checkout` | Form data pembeli + ringkasan pesanan |
| `/orders/:orderNumber` | Konfirmasi "Order berhasil" (tetap tampil saat di-refresh) |
| `/favorites` | Produk favorit (disimpan di perangkat) |
| `/orders` | Lacak Pesanan: cari nomor pesanan + daftar pesanan dari perangkat ini |

Keranjang tampil sebagai drawer dari ikon keranjang di header. Navigasi: sidebar di desktop, navigasi bawah di mobile.

### Admin

| Route | Halaman |
|---|---|
| `/admin/login` | Login admin |
| `/admin/products` | Daftar produk: cari nama/SKU, filter kategori & status, pagination, hapus (dengan konfirmasi) |
| `/admin/products/new` | Tambah produk (SKU otomatis bila dikosongkan, input harga format Rupiah, editor spesifikasi) |
| `/admin/products/:id/edit` | Edit produk |
| `/admin/orders` | Daftar order: cari nomor order/nama, filter status, tombol follow up WhatsApp |
| `/admin/orders/:id` | Detail order + item, ubah status (pembatalan mengembalikan stok), follow up WhatsApp |

Akun admin dibuat oleh `AdminSeeder` di backend dari `ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env` backend.

## Perilaku Penting

- **Validasi stok di keranjang:** jumlah tidak bisa melebihi stok produk (di kartu produk, halaman detail, dan keranjang). Produk stok 0 tidak bisa ditambahkan.
- **Total otomatis:** harga efektif (`sale_price ?? base_price`) × qty per item, dijumlahkan sebagai subtotal (`src/utils/pricing.ts`).
- **Keranjang tersimpan** di `localStorage` (`minishop-cart-v1`), tidak hilang saat refresh.
- **Checkout** mengirim hanya `productId` dan `quantity`; harga dihitung ulang di server.
  - **409** (stok berubah): item yang kurang ditampilkan dan keranjang disesuaikan otomatis.
  - **422**: pesan error tampil per field.
- **Favorit & riwayat pesanan** disimpan di `localStorage` (`minishop-favorites-v1`, `minishop-orders-v1`).
- **Jumlah terjual** di kartu produk berasal dari data order asli (`sold_count` dari backend), bukan data dummy.
- **Token admin** disimpan di `sessionStorage` dan dikirim sebagai `Authorization: Bearer` hanya untuk endpoint `/admin/*`. Respons 401 membuat admin otomatis logout.

## Struktur Folder

```
src/
├── components/         # Komponen toko (Header, ProductCard, CartDrawer, ...)
│   └── admin/          # Komponen UI admin (tabel, dialog, input Rupiah, tombol WA)
├── assets/             # Latar hero/confetti & ikon kategori 3D
├── context/            # CartProvider & FavoritesProvider (localStorage)
├── hooks/              # useCart, query/mutation React Query (toko & admin)
├── lib/                # axios (ApiError, interceptor), queryClient, adminAuth
├── pages/              # Checkout, OrderSuccess, Favorites, TrackOrder
│   └── admin/          # Halaman & routing admin
├── services/           # storeApi, adminApi
├── types/              # Tipe data sesuai response backend
└── utils/              # formatRupiah, getEffectivePrice, helper WhatsApp, konstanta katalog
```

## Known Limitations

- Belum ada pembayaran online; metode bayar hanya dicatat (COD / transfer).
- Ongkos kirim selalu gratis.
- Data produk di keranjang (`localStorage`) bisa usang; stok final tetap divalidasi backend saat checkout.
- Deploy ke Vercel/Netlify membutuhkan rewrite semua route ke `index.html` (SPA), agar refresh di `/orders/...` atau `/admin/...` tidak 404.
- Favorit dan riwayat pesanan hanya tersimpan di perangkat (tidak ada akun pembeli).
