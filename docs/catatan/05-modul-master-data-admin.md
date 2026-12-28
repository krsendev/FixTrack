# Catatan Tahap 4: Modul Master Data (Admin)

Dokumen ini mencatat pembangunan 4 modul CRUD Master Data yang hanya dapat diakses oleh role **`admin`** melalui middleware `role:admin`:
1. **Kategori Perangkat** (`/admin/device-categories`)
2. **Katalog Jasa Servis** (`/admin/service-catalogs`)
3. **Stok Sparepart** (`/admin/spare-parts`)
4. **Data Teknisi** (`/admin/technicians`)

---

## 1. Pola Arsitektur Backend (Sesuai Class Diagram)
Untuk menjaga Controller tetap bersih dan mudah dipetakan ke **Class Diagram** & **Sequence Diagram**:
- **Controller (`app/Http/Controllers/Admin/...`):** Mengatur alur request -> response Inertia / redirect dengan flash message.
- **FormRequest (`app/Http/Requests/Admin/...`):** Memisahkan aturan validasi input (mis. `unique` slug/sku/email, batas angka `>= 0`).
- **Route Protection:** Seluruh route berada di dalam grup:
  ```php
  Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
      // ...
  });
  ```

---

## 2. Daftar Modul & Aturan Bisnis Penting

### A. Kategori Perangkat (`DeviceCategoryController`)
- `index`: tampilkan daftar kategori beserta jumlah katalog jasa & order terkait (`withCount`).
- `store` & `update`: otomatis membentuk `slug` dari `name` (`Str::slug($name)`) jika tidak diisi manual, dengan validasi unik.
- `destroy`: **cegah penghapusan** jika kategori masih dipakai oleh `service_orders` (tampilkan pesan flash `error`), agar riwayat servis tidak rusak.

### B. Katalog Jasa Servis (`ServiceCatalogController`)
- `index`: tampilkan daftar katalog jasa beserta relasi `deviceCategory` dan daftar seluruh kategori untuk pilihan dropdown + filter kategori.
- `store`, `update`, `destroy`: kelola nama jasa, kategori, `base_price` (`>= 0`), `estimated_duration_hours` (`>= 1`), dan deskripsi.

### C. Stok Sparepart (`SparePartController`)
- `index`: tampilkan daftar sparepart, filter pencarian SKU/nama, serta badge peringatan otomatis jika `stock <= min_stock_alert`.
- `store`, `update`, `destroy`: cegah hapus jika sparepart sudah pernah dipakai di `service_order_parts`.
- `restock` (endpoint tambahan): tambah stok masuk dengan cepat (`stock + quantity`).
- *(Bonus: endpoint read-only `/technician/spare-parts` untuk role `technician` agar teknisi bisa mengecek ketersediaan stok.)*

### D. Data Teknisi (`TechnicianController`)
- `index`: tampilkan seluruh `users` dengan `role = 'technician'` beserta jumlah order yang sedang/pernah ditangani.
- `store`: buat akun baru otomatis dengan `role = 'technician'` dan password ter-hash.
- `update`: ubah nama, email, telepon, alamat, serta password opsional (hanya di-update jika diisi).
- `destroy`: cegah hapus jika teknisi masih memiliki order aktif (`status` belum `completed`/`cancelled`).

---

## 3. Troubleshooting & Masalah yang Ditemui Saat Eksekusi

1. **`[MISSING_EXPORT] "dashboard" / "home" is not exported by "resources/js/routes/index.ts"` (Wayfinder)**
   - **Penyebab:** Salah namespace import controller di `routes/web.php` (`App\Http\Controllers\Settings\...` alih-alih `Admin\...`) dan typo resource `'device-category'` (seharusnya jamak `'device-categories'`), sehingga `ReflectionException` membuat Wayfinder gagal memproses route dari `web.php`.
   - **Solusi:** Perbaiki namespace menjadi `App\Http\Controllers\Admin\...`, ubah resource menjadi `'device-categories'`, pastikan `home`, `dashboard`, dan `require __DIR__.'/settings.php';` ada, lalu jalankan `php artisan optimize:clear && php artisan wayfinder:generate --with-form`.

2. **`Property 'form' does not exist` pada `tsc --noEmit` setelah menjalankan `wayfinder:generate`**
   - **Penyebab:** Di `vite.config.ts`, Wayfinder diaktifkan dengan `formVariants: true`, sehingga perintah manual `php artisan wayfinder:generate` tanpa flag `--with-form` men-generate route/action tanpa method `.form()`.
   - **Solusi:** Selalu sertakan flag `--with-form`: `php artisan wayfinder:generate --with-form` (atau jalankan `npm run build` yang memanggil plugin Vite dengan `formVariants: true`), lalu jalankan ulang `npm run types:check`.

