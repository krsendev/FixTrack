# Catatan Tahap 3: Role Middleware, Shared Props Inertia & Layout UI Dinamis

Dokumen ini mencatat penerapan otorisasi berbasis 3 role (`admin`, `technician`, `customer`), pembagian data global ke React melalui Inertia, serta penyusunan navigasi sidebar dan dashboard dinamis sesuai role.

---

## 1. Middleware Otorisasi Role (`EnsureUserHasRole`)
Generate middleware:
```bash
php artisan make:middleware EnsureUserHasRole
```
Fungsi: membatasi akses route hanya untuk role tertentu (jika tidak cocok, kembalikan `403 Forbidden`).

Daftarkan alias middleware di `bootstrap/app.php` (Laravel 12/13 tidak lagi memakai `Kernel.php`):
```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'role' => \App\Http\Middleware\EnsureUserHasRole::class,
    ]);
    // middleware starter kit lainnya tetap dipertahankan
})
```

---

## 2. Shared Data Inertia (`HandleInertiaRequests`)
Di `app/Http/Middleware/HandleInertiaRequests.php`, pastikan data berikut ikut dibagikan ke seluruh halaman React:
- `auth.user` (memuat `role` dan `phone` agar UI React tahu menu apa yang boleh ditampilkan).
- `flash` (`success` dan `error` dari session) agar notifikasi berhasil/gagal tampil konsisten setelah form disubmit.

---

## 3. Dashboard Dinamis per Role (`DashboardController`)
Generate controller:
```bash
php artisan make:controller DashboardController
```
Satu endpoint `GET /dashboard` menghitung metrik ringkasan berbeda tergantung `$request->user()->role`:
- **`admin`**: total tiket aktif, menunggu penugasan (`pending`), siap dibayar (`ready_for_pickup`), total pendapatan lunas (`paid`), dan jumlah sparepart stok menipis.
- **`technician`**: jumlah tiket `diagnosing`, `in_progress`, `ready_for_pickup`, serta daftar tugas terbarunya.
- **`customer`**: jumlah servis aktif, menunggu persetujuan biaya (`waiting_approval`), selesai (`completed`), serta daftar tiket miliknya.

---

## 4. Komponen Frontend React (`resources/js/`)
- Update tipe TypeScript `User` (menambahkan `role: 'admin' | 'technician' | 'customer'`, `phone?: string | null`, `address?: string | null`).
- Sesuaikan `resources/js/components/app-sidebar.tsx` agar item menu sidebar tampil sesuai role user.
- Buat komponen reusable `resources/js/components/status-badge.tsx` untuk menampilkan label & warna status tiket dalam Bahasa Indonesia.
- Perbarui `resources/js/pages/dashboard.tsx` agar merender kartu ringkasan dan tabel cepat sesuai role yang login.
