# Catatan Tahap 2B: Eloquent Models, Relasi OOP & Seeder Data Awal

Dokumen ini mencatat pembuatan 8 Model baru (+ pembaruan model `User`) beserta relasi Eloquent OOP yang nantinya dipetakan langsung ke **Class Diagram** di laporan, serta pengisian data awal menggunakan **Seeder**.

---

## 1. Generate 8 File Model Baru
Jalankan perintah berikut di root proyek:
```bash
php artisan make:model DeviceCategory
php artisan make:model ServiceCatalog
php artisan make:model SparePart
php artisan make:model ServiceOrder
php artisan make:model ServiceOrderItem
php artisan make:model ServiceOrderPart
php artisan make:model ServiceLog
php artisan make:model Payment
```
*(Model `User` sudah ada di `app/Models/User.php` bawaan Laravel.)*

---

## 2. Daftar Relasi Eloquent (Pemetaan ke Class Diagram)

| Model | Relasi Utama | Helper / Method Khusus |
| :--- | :--- | :--- |
| `User` | `hasMany(ServiceOrder, 'customer_id')`, `hasMany(ServiceOrder, 'technician_id')`, `hasMany(ServiceLog)`, `hasMany(Payment, 'processed_by')` | `isAdmin()`, `isTechnician()`, `isCustomer()` |
| `DeviceCategory` | `hasMany(ServiceCatalog)`, `hasMany(ServiceOrder)` | - |
| `ServiceCatalog` | `belongsTo(DeviceCategory)`, `hasMany(ServiceOrderItem)` | - |
| `SparePart` | `hasMany(ServiceOrderPart)` | `isLowStock(): bool` |
| `ServiceOrder` | `belongsTo(User, 'customer_id')`, `belongsTo(User, 'technician_id')`, `belongsTo(DeviceCategory)`, `hasMany(ServiceOrderItem)`, `hasMany(ServiceOrderPart)`, `hasMany(ServiceLog)`, `hasOne(Payment)` | - |
| `ServiceOrderItem` | `belongsTo(ServiceOrder)`, `belongsTo(ServiceCatalog)` | - |
| `ServiceOrderPart` | `belongsTo(ServiceOrder)`, `belongsTo(SparePart)` | - |
| `ServiceLog` | `belongsTo(ServiceOrder)`, `belongsTo(User)` | - |
| `Payment` | `belongsTo(ServiceOrder)`, `belongsTo(User, 'processed_by')` | `isPaid(): bool` |

---

## 3. Data Awal Seeder (`DatabaseSeeder` / `FixTrackSeeder`)
Untuk memudahkan pengujian dan demo 3 role:
- **Akun Demo (password semua: `password`):**
  - Admin: `admin@fixtrack.test` (`role: admin`)
  - Teknisi 1 & 2: `budi.tech@fixtrack.test`, `sari.tech@fixtrack.test` (`role: technician`)
  - Pelanggan 1 & 2: `andi@fixtrack.test`, `rina@fixtrack.test` (`role: customer`)
- **Master Data Awal:**
  - 4 Kategori Perangkat (`Smartphone`, `Laptop`, `Tablet`, `PC Desktop`)
  - 6 Katalog Jasa Servis
  - 5 Sparepart (termasuk 1 item dengan stok <= `min_stock_alert` untuk menguji indikator stok menipis)

Jalankan seeder dengan:
```bash
php artisan db:seed
```
*(Gunakan `firstOrCreate` atau `updateOrCreate` pada seeder agar aman dijalankan ulang tanpa error duplikat `email`/`slug`/`sku`.)*

---

## 4. Troubleshooting & Masalah yang Ditemui Saat Eksekusi

1. **`SQLSTATE[42703]: Undefined column: column "role" of relation "users" does not exist` & `column "slug" of relation "device_categories" does not exist`**
   - **Penyebab:** Beberapa file migration (seperti `add_profile_fields_to_users_table` dan `device_categories`) sebelumnya sempat dieksekusi oleh `php artisan migrate` saat masih berisi template kosong (`//`) atau belum tersimpan di editor, sehingga Laravel menandainya sudah jalan (`DONE`) tanpa kolom-kolom baru.
   - **Solusi:** Isi dan simpan seluruh file migration yang masih kosong, lalu jalankan `php artisan migrate:fresh --seed` untuk membangun ulang seluruh tabel dari awal sekaligus menjalankan seeder.

2. **`SQLSTATE[42P07]: Duplicate table: relation "spare_parts" already exists` pada `create_service_orders_table`**
   - **Penyebab:** Di dalam file `create_service_orders_table.php` sempat ter-paste isi `Schema::create('spare_parts', ...)` alih-alih `service_orders`.
   - **Solusi:** Cek semua file dengan `grep -n "Schema::" database/migrations/2026_12_18_*.php`, perbaiki isi `create_service_orders_table.php`, lalu jalankan ulang `php artisan migrate:fresh --seed`.

