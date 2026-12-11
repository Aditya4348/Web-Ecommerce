# MiniShop — Backend (Laravel)

REST API untuk MiniShop: katalog produk, checkout dengan validasi & pengurangan stok, dan endpoint admin.

> Dokumentasi lengkap (overview, cara menjalankan, daftar endpoint dengan contoh request/response, known limitations) ada di **[README utama](../README.md)**.

## Ringkas

```bash
composer install
cp .env.example .env
php artisan key:generate
# isi ADMIN_PASSWORD di .env
php artisan migrate --seed
php artisan serve          # http://localhost:8000/api
php artisan test           # feature test (Pest)
```

## Environment Penting

| Variabel | Default | Keterangan |
|---|---|---|
| `DB_CONNECTION` | `sqlite` | Database (file `database/database.sqlite`) |
| `FRONTEND_URL` | `http://localhost:5173` | Origin yang diizinkan CORS (pisahkan dengan koma bila lebih dari satu) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | – | Akun admin yang dibuat `AdminSeeder` (dilewati bila kosong) |

## Struktur Kode

| Lokasi | Isi |
|---|---|
| `app/Http/Controllers/Api/Customer`, `.../Admin` | Controller publik & admin |
| `app/Http/Requests/Customer`, `.../Admin` | Validasi input (Form Request) |
| `app/Http/Resources/Customer`, `.../Admin` | Bentuk response JSON |
| `app/Services/OrderService.php` | Logika checkout: transaksi, lock stok, harga dari server, pengurangan stok |
| `app/Http/Middleware/EnsureUserIsAdmin.php` | Middleware `admin` (403 bila bukan admin) |
| `app/Exceptions/InsufficientStockException.php` | Response 409 saat stok tidak cukup |
| `database/migrations`, `database/seeders` | Skema & seed data (5 kategori, 12 produk, admin) |
| `tests/Feature` | Feature test endpoint, checkout, admin, skema, dan seeder |
| `Dockerfile`, `docker/entrypoint.sh` | Image Docker (migrasi & seed otomatis saat pertama jalan) |
