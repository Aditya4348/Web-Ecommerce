# AI Usage — MiniShop

Dokumen ini menjelaskan AI coding tools yang dipakai selama pengerjaan MiniShop, contoh prompt untuk bagian krusial, dan bagaimana hasil AI diverifikasi.

## 1. Tools yang Dipakai

| Tool | Dipakai untuk |
|---|---|
| **Claude Code** (model Claude Opus) | Analisis kebutuhan dari PDF, penyusunan task per sprint (`TASKS.md`), implementasi backend Laravel & frontend React, penulisan feature test, debugging, dan pengecekan tampilan di browser |
| **ChatGPT (generative image)** | Membuat aset visual: latar hero/confetti (`bg-asset.jpeg`) dan ikon kategori 3D (`icon-asset.png`). Aset kemudian dipotong dan dihapus latarnya, hasilnya ada di `torin-store/src/assets/` |

Foto produk pada seed data memakai placeholder dari picsum.photos (bukan buatan AI).

## 2. Cara Kerja dengan AI

1. AI menganalisis PDF dan frontend yang sudah ada, lalu menyusun rencana kerja bertahap di [`TASKS.md`](TASKS.md) (Sprint 1–5 backend, FE-1–FE-7 frontend).
2. Setiap task dikerjakan satu per satu: saya menempelkan potongan task dari `TASKS.md` sebagai prompt.
3. Setelah setiap task, saya mereview hasil, menjalankan test/aplikasi, dan memberi koreksi bila perlu.

## 3. Contoh Prompt untuk Bagian Krusial

### Prompt 1 — Checkout & pengurangan stok (backend)

Prompt yang dipakai (task Sprint 3 dari `TASKS.md` + instruksi):

```
## Sprint 3 — Checkout & Order (Paling Penting)

### BE-3.1 `POST /api/orders`
- [ ] Validasi `StoreOrderRequest`: data pembeli wajib, `items` array min 1, `productId` harus ada,
      `quantity` ≥ 1; produk duplikat digabung jumlahnya.
- [ ] Logika di `OrderService::checkout()`:
  1. `DB::transaction(...)`
  2. Ambil produk dengan `lockForUpdate()` (cegah stok minus saat checkout bersamaan).
  3. Cek `quantity <= stock` per item; jika kurang → 409/422 dengan detail { productId, requested, available }.
  4. Harga dihitung ulang di server, jangan percaya harga dari client.
  5. Buat `orders` + `order_items`, lalu `decrement('stock', qty)`.
- [ ] Response 201 berisi ringkasan order (nomor order, item, total) untuk halaman "Order berhasil".

### BE-3.2 `GET /api/orders/{order_number}` (publik)
- [ ] Menampilkan ulang ringkasan order (mis. setelah refresh halaman konfirmasi).

Selesai jika: Feature test untuk checkout sukses (stok berkurang), stok kurang (ditolak & stok tidak berubah),
produk tidak ada, dan perhitungan total.

sekarang kerjakan Bagian ini
```

**Hasil:** `app/Services/OrderService.php` — transaksi database, produk dikunci dengan urutan id yang konsisten (mencegah deadlock), semua item yang stoknya kurang dikumpulkan lalu ditolak sekaligus dengan HTTP 409, harga diambil dari kolom `effective_price` dan dihitung dalam satuan sen (tanpa selisih pembulatan), lalu stok dikurangi. Disertai 19 feature test di `tests/Feature/CheckoutApiTest.php`.

### Prompt 2 — Kalkulasi cart & validasi stok (frontend)

Prompt yang dipakai (task FE-4 dari `TASKS.md` + instruksi):

```
### FE-4. Cart (PDF 1.3)
- [ ] Pindahkan state cart dari `App.tsx` ke `CartContext` (`src/context/CartContext.tsx`) + hook `useCart()`:
      `addItem`, `updateQuantity`, `removeItem`, `clear`, `totalItems`, `subtotal`.
- [ ] Validasi stok: quantity tidak boleh melebihi `product.stock` — saat add to cart (list & detail),
      tombol `+` di cart, dan counter quantity di `ProductDetail`; tampilkan pesan "Stok tersisa N".
- [ ] Produk stok 0 tidak bisa ditambahkan (tombol disabled).
- [ ] Kalkulasi otomatis: harga efektif × qty per item dan subtotal (harga efektif = sale_price ?? base_price),
      dipusatkan di satu helper `getEffectivePrice()`.
- [ ] (Bonus PDF 1.5) Persist cart di `localStorage`; muat ulang saat refresh.

Selesai jika: add/update/remove berjalan, total benar, qty tidak bisa melewati stok, cart tetap ada setelah refresh.

sekarang kerjakan bagian ini
```

**Hasil:** `CartProvider` + `useCart()` dengan pembatasan stok di satu tempat (berlaku dari kartu produk, halaman detail, maupun keranjang), helper `utils/pricing.ts`, dan penyimpanan cart di `localStorage`. Pada FE-5, respons 409 dari checkout dipakai untuk menyesuaikan jumlah di cart dengan stok terbaru (`applyStockLimit`).

## 4. Keputusan & Koreksi dari Saya

Hasil AI tidak diterima begitu saja. Beberapa keputusan dan koreksi yang saya berikan:

- **Scope produk:** varian warna/ukuran dari project lama dihapus agar stok cukup per produk (sesuai PDF), tetapi spesifikasi produk dipertahankan.
- **Tanpa data dummy:** rating dan jumlah ulasan palsu ditolak. "Jumlah terjual" dihitung dari order asli (order yang dibatalkan tidak dihitung).
- **Struktur kode:** meminta Controller, Resource, dan Request dipisah ke folder `Customer` dan `Admin`.
- **Database:** meminta index disesuaikan dengan filter di frontend (kategori, harga, stok, urutan).
- **Admin:** meminta SKU otomatis, input harga berformat Rupiah, dan tombol follow up WhatsApp di daftar order.
- **UI/UX:** memberikan mockup dan design system (warna, font, radius), lalu melaporkan masalah tampilan mobile lewat screenshot sampai diperbaiki.

## 5. Verifikasi Hasil AI

- **Backend:** 126 feature test (Pest) — `php artisan test`. Mencakup checkout, stok kurang (409), harga dari server, pembatalan order mengembalikan stok, auth admin (401/403), validasi CRUD, filter katalog, dan seeder.
- **Frontend:** `npm run lint` dan `npm run build` (type-check TypeScript) dijalankan setiap perubahan.
- **End-to-end di browser:** alur katalog → cart → checkout → halaman "Order berhasil", skenario stok habis direbut pembeli lain (409), login admin, tambah/edit/hapus produk, dan pembatalan order. Pengujian memakai database sementara agar data lokal tidak tersentuh.
- **Responsive:** pengecekan di lebar 320px, 375px, tablet, dan desktop.

## 6. Batasan yang Disadari

- `lockForUpdate()` tidak berefek di SQLite; perlindungan checkout bersamaan baru benar-benar aktif di MySQL/PostgreSQL. Logikanya sudah diuji, tetapi belum diuji dengan request yang benar-benar bersamaan.
- Kode hasil AI tetap memerlukan review manusia; beberapa bug (mis. tampilan mobile, produk tanpa gambar, badge diskon -0%) baru ketahuan saat pengecekan dan kemudian diperbaiki.
