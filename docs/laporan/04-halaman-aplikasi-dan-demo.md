# Daftar Halaman Aplikasi & Panduan Screenshot Laporan (FixTrack)

Gunakan daftar ini untuk mengambil screenshot seluruh halaman aplikasi beserta penjelasan fungsinya di bab **Halaman Aplikasi** pada laporan akhir.

---

## 1. Akun Demo & Tiket Contoh (Hasil `FixTrackSeeder`)

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin / Kasir | `admin@fixtrack.test` | `password` |
| Teknisi 1 | `budi.tech@fixtrack.test` | `password` |
| Teknisi 2 | `sari.tech@fixtrack.test` | `password` |
| Pelanggan 1 | `andi@fixtrack.test` | `password` |
| Pelanggan 2 | `rina@fixtrack.test` | `password` |

**Tiket Contoh yang Sudah Tersedia:**
- `SRV-20261224-001` — Status **`completed`** (Andi, Samsung Galaxy S23, lunas `INV-20261224-001`)
- `SRV-20261226-001` — Status **`ready_for_pickup`** (Rina, Lenovo ThinkPad X1 Carbon, siap dibayar di kasir)
- `SRV-20261227-001` — Status **`in_progress`** (Andi, ASUS ZenBook 14 OLED)
- `SRV-20261228-001` — Status **`waiting_approval`** (Rina, iPad Air 5, siap diuji Setujui/Tolak)
- `SRV-20261228-002` — Status **`pending`** (Andi, Workstation Ryzen 5, siap ditugaskan Admin)

---

## 2. Daftar Halaman & Penjelasan untuk Laporan

| No | Halaman | URL | Role | Penjelasan Fungsi & Elemen Utama |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Beranda / Landing Page | `/` | Publik | Menampilkan identitas FixTrack, form pencarian cepat kode tiket servis, ringkasan alur kerja 4 tahap, dan katalog layanan beserta tarif dasar yang diambil langsung dari database PostgreSQL. |
| 2 | Lacak Tiket Publik | `/track?ticket=SRV-20261227-001` | Publik | Menampilkan progress stepper 6 tahap, info perangkat, diagnosa, estimasi biaya, status garansi, dan timeline `service_logs` tanpa menampilkan data pribadi pelanggan. |
| 3 | Login | `/login` | Publik | Form autentikasi terintegrasi Laravel Fortify dengan tampilan FixTrack dan daftar akun demo pengujian. |
| 4 | Registrasi | `/register` | Publik | Form pendaftaran akun baru (otomatis mendapat peran `customer`). |
| 5 | Dashboard (Admin/Teknisi/Pelanggan) | `/dashboard` | Semua Role | Kartu metrik KPI dan tabel tiket terbaru yang menyesuaikan peran pengguna aktif beserta tombol aksi cepat. |
| 6 | Kategori Perangkat | `/admin/device-categories` | Admin | CRUD kategori perangkat dengan auto-slug dan proteksi hapus bila kategori masih memiliki tiket. |
| 7 | Katalog Jasa Servis | `/admin/service-catalogs` | Admin | CRUD jasa standar lengkap dengan tarif dasar, estimasi durasi, dan filter kategori. |
| 8 | Stok Sparepart (Admin) | `/admin/spare-parts` | Admin | CRUD inventaris sparepart, pencarian SKU/nama, badge peringatan stok menipis (`stock <= min_stock_alert`), dan modal Restock cepat. |
| 9 | Data Teknisi | `/admin/technicians` | Admin | CRUD akun teknisi beserta monitoring jumlah tugas aktif & total riwayat pengerjaan. |
| 10 | Daftar & Input Walk-in Tiket | `/admin/service-orders` & `/create` | Admin | Monitoring seluruh tiket dengan filter status/pencarian dan form pendaftaran unit datang langsung (*walk-in*). |
| 11 | Detail & Penugasan Teknisi | `/admin/service-orders/{id}` | Admin | Progress stepper, keluhan & diagnosa, penugasan/ubah teknisi, pembatalan tiket, rincian biaya, dan timeline histori. |
| 12 | Kasir & Pembayaran | `/admin/payments` & `/orders/{id}` | Admin | Antrean unit siap bayar, kalkulasi otomatis jasa + sparepart - diskon, pilihan metode bayar (`cash`/`transfer`/`qris`), dan riwayat invoice lunas. |
| 13 | Nota Pembayaran & Garansi | `/payments/{id}/receipt` | Admin / Pelanggan Pemilik | Tampilan invoice *print-friendly* (`@media print`) lengkap dengan rincian jasa, sparepart, masa garansi, dan tombol cetak/simpan PDF. |
| 14 | Laporan Servis & Export CSV | `/admin/reports` | Admin | Filter periode tanggal, kategori, dan status; kartu KPI pendapatan jasa vs sparepart vs diskon; rekap per kategori; tombol cetak laporan & export CSV. |
| 15 | Tugas & Workbench Teknisi | `/technician/service-orders/{id}` | Teknisi | Form input diagnosa & estimasi biaya, tambah/hapus jasa & sparepart (potong stok otomatis), tambah log progres, dan tombol tandai siap diambil. |
| 16 | Stok Sparepart (Teknisi) | `/technician/spare-parts` | Teknisi | Halaman *read-only* pengecekan ketersediaan stok & harga satuan sparepart. |
| 17 | Servis Saya & Pengajuan Online | `/customer/service-orders` & `/create` | Pelanggan | Daftar tiket milik pelanggan, form pengajuan servis baru disertai referensi tarif dasar per kategori. |
| 18 | Detail & Persetujuan Estimasi | `/customer/service-orders/{id}` | Pelanggan | Progress stepper, panel persetujuan/penolakan estimasi biaya (saat `waiting_approval`), rincian biaya, timeline progres, dan tombol cetak nota. |
