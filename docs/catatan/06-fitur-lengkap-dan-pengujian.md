# Catatan Tahap 5–8: Penyelesaian Seluruh Fitur, Branding UI & Verifikasi

Dokumen ini mencatat pengerjaan lengkap aplikasi **FixTrack** di lingkungan lokal hingga seluruh modul siap didemokan dan dijadikan bahan laporan.

---

## 1. Perbaikan Bug Fondasi (Model & DashboardController)
Saat audit kode sebelum melanjutkan fitur inti, ditemukan dan diperbaiki beberapa bug laten:
- `app/Models/DeviceCategory.php`: typo `$fillabel` -> `$fillable`, serta nama relasi `serviceCatalog()` -> `serviceCatalogs()`.
- `app/Models/ServiceCatalog.php`: menambahkan relasi `deviceCategory(): BelongsTo`.
- `app/Models/SparePart.php`: relasi `serviceOrderItems()` diperbaiki menjadi `serviceOrderParts(): HasMany` ke `ServiceOrderPart::class`.
- `app/Models/ServiceOrderPart.php`: typo `$fillable` `'service_oreder_id'` -> `'service_order_id'`.
- `app/Models/ServiceLog.php` & `Payment.php`: memindahkan relasi `processor()` ke `Payment::class`.
- `app/Models/ServiceOrder.php`: menghapus duplikat `serviceOrderItems()` dan mengurutkan `logs()` terbaru di atas.
- `app/Http/Controllers/DashboardController.php`: memperbaiki query `ready_for_pickup` admin yang sebelumnya mengarah ke `Payment` (seharusnya `ServiceOrder`) dan typo `$baseeQuery`.

---

## 2. Arsitektur Fitur Lengkap yang Dibangun
- **Service Layer (`app/Services/`):**
  - `ServiceOrderService` — kode tiket `SRV-YYYYMMDD-XXX`, pembuatan order, penugasan teknisi, diagnosa & estimasi, approval/reject pelanggan, cancel, ready for pickup, log histori.
  - `RepairExecutionService` — tambah/hapus jasa dan sparepart dengan `DB::transaction` & `lockForUpdate()` untuk mencegah stok minus.
  - `PaymentService` — nomor invoice `INV-YYYYMMDD-XXX`, kalkulasi server-side jasa + sparepart - diskon, pelunasan & perubahan status tiket ke `completed`.
- **Modul Publik:** Landing page `/` (form lacak cepat + katalog layanan dari PostgreSQL) dan `/track` (halaman pelacakan tanpa membocorkan data pribadi pelanggan).
- **Modul Admin:** CRUD Kategori Perangkat, Katalog Jasa, Sparepart (+ alert & restock), Data Teknisi, Tiket Servis & Walk-in, Penugasan Teknisi, Kasir & Pembayaran, Laporan (+ Export CSV & print-friendly).
- **Modul Teknisi:** Daftar tugas, Workbench lengkap (diagnosa, log progres, jasa, sparepart, tandai siap diambil), serta stok sparepart *read-only*.
- **Modul Pelanggan:** Daftar servis, pengajuan servis online dengan referensi tarif katalog, detail tracking + tombol Setujui/Tolak estimasi biaya, dan akses nota lunas milik sendiri.
- **Branding UI (Tactile Industrial Daylight — Braun / Teenage Engineering Inspired):**
  - Default **tema terang** (`appearance = 'light'`), kanvas *machined aluminum stone* `#F2F3F0` dengan **micro-dot technical grid** (`.bg-dot-grid`), panel putih taktil (`.surface-tactile`), dan satu aksen terkunci **Safety Signal Orange (`#EA580C`)**.
  - Tipografi self-hosted 3 peran melalui Bunny Fonts: **`Space Grotesk`** (display/judul & metrik), **`Plus Jakarta Sans`** (kontrol UI), dan **`JetBrains Mono`** (kode tiket `SRV-...`, SKU, invoice, dan nominal).
  - **Perforated Hardware Diagnostic Ticket** (kartu tiket fisik dengan lubang sobekan samping + garis perforasi putus-putus, foto flat-lay presisi `public/images/bench-flatlay.jpg`, serta **6-segment LED progress bar interaktif**).
  - **Workshop Bay Board (`Board | Tabel`)** di Dashboard & seluruh halaman daftar tiket (`admin`, `technician`, `customer`) menggunakan `TicketBayCard` lengkap dengan indikator 6-LED dan badge inisial teknisi/pelanggan.
  - **1-click isi cepat akun demo** di halaman login split-screen, **stock health bar** di Sparepart, **bar komposisi pendapatan** di Laporan, serta CSS `@media print` bersih untuk Nota Garansi & Laporan.
- **Seeder Lengkap (`FixTrackSeeder`):** Menambahkan 5 sampel tiket pada semua status siklus hidup (`completed`, `ready_for_pickup`, `in_progress`, `waiting_approval`, `pending`).

---

## 3. Verifikasi & Pengujian
1. **Database PostgreSQL:** `php artisan migrate:fresh --seed` — seluruh 12 migration sukses, 5 user, 4 kategori, 6 katalog jasa, 5 sparepart, 5 tiket contoh, 1 invoice lunas.
2. **TypeScript & Frontend Build:** `php artisan wayfinder:generate --with-form && npm run types:check && npm run build` — **0 error**, build selesai dalam 848 ms.
3. **Automated Tests (Pest):** `php artisan test` — **32 passed, 0 failed, 3 skipped (email/2FA starter kit), 155 assertions**.
