# Catatan Tahap 2A: Pembuatan Migrasi Database (9 Tabel ERD)

Dokumen ini mencatat urutan, struktur, dan keputusan desain saat membuat migrasi database **FixTrack** di PostgreSQL.

---

## 1. Urutan Generate File Migration
Migration dijalankan berurutan sesuai timestamp. Buat mulai dari tabel yang tidak bergantung pada tabel lain hingga tabel transaksi detail:

```bash
php artisan make:migration add_profile_fields_to_users_table --table=users
php artisan make:migration create_device_categories_table
php artisan make:migration create_service_catalogs_table
php artisan make:migration create_spare_parts_table
php artisan make:migration create_service_orders_table
php artisan make:migration create_service_order_items_table
php artisan make:migration create_service_order_parts_table
php artisan make:migration create_service_logs_table
php artisan make:migration create_payments_table
```

---

## 2. Ringkasan Tabel & Keputusan Desain

| No | Tabel | Fungsi | Catatan Desain |
| :--- | :--- | :--- | :--- |
| 1 | `users` | Akun Admin, Teknisi, Pelanggan | Tambah `role`, `phone`, `address`. Pakai `string(20)` agar fleksibel di PostgreSQL tanpa `ALTER TYPE`. |
| 2 | `device_categories` | Master kategori perangkat (Laptop, HP, dll.) | Kolom `slug` unik untuk URL/filter rapi. |
| 3 | `service_catalogs` | Master jasa standar per kategori | `device_category_id` dengan `cascadeOnDelete()`. |
| 4 | `spare_parts` | Master suku cadang & stok | `sku` unik, `min_stock_alert` untuk penanda stok menipis. |
| 5 | `service_orders` | Tiket & status servis utama | `ticket_code` unik; FK ke `users` (`customer_id` wajib, `technician_id` nullable). |
| 6 | `service_order_items` | Rincian biaya jasa per tiket | `service_catalog_id` nullable agar teknisi tetap bisa input jasa custom. |
| 7 | `service_order_parts` | Sparepart terpakai per tiket | `unit_price` di-snapshot saat transaksi agar nota lama tidak berubah jika harga master naik. |
| 8 | `service_logs` | Timeline riwayat progres tiket | Menyimpan `status_snapshot` dan catatan progres tiap perubahan status. |
| 9 | `payments` | Tagihan & pembayaran | `service_order_id` dibuat `unique()` untuk relasi 1-to-1; `invoice_number` unik. |

---

## 3. Verifikasi Migrasi di PostgreSQL
Setelah mengisi semua file di `database/migrations/`, jalankan:
```bash
php artisan migrate
PGPASSWORD=fixtrack_pass psql -h 127.0.0.1 -U fixtrack -d fixtrack -c "\dt"
```

Pastikan ke-9 tabel di atas (ditambah tabel bawaan Laravel seperti `migrations`, `sessions`, `cache`, `jobs`) muncul di daftar tabel PostgreSQL.

---

## 4. Troubleshooting & Masalah yang Ditemui Saat Eksekusi

1. **`Illuminate\Database\QueryException: could not find driver (Connection: sqlite)`**
   - **Penyebab:** Konfigurasi `.env` masih memakai `DB_CONNECTION=sqlite` (atau variabel `DB_HOST`..`DB_PASSWORD` masih ter-comment `#`), sementara driver `php-sqlite3` tidak terpasang.
   - **Solusi:** Ubah `DB_CONNECTION=pgsql` dan aktifkan seluruh kredensial PostgreSQL (`DB_PORT=5432`, `DB_DATABASE=fixtrack`, dst.), jalankan `sudo service postgresql start`, lalu `php artisan config:clear && php artisan migrate`.

2. **`SQLSTATE[42P07]: Duplicate table: relation "service_logs" already exists` & tabel `payments` belum ada**
   - **Penyebab:** Perintah `php artisan make:migration create_service_logs_table` sempat ter-generate dua kali (`013726` yang sudah lengkap dan `013820` yang masih boilerplate kosong), sementara `create_payments_table` terlewat.
   - **Solusi:** Hapus file duplikat (`rm database/migrations/2026_12_18_013820_create_service_logs_table.php`), buat `php artisan make:migration create_payments_table`, isi skemanya, lalu jalankan kembali `php artisan migrate`.

