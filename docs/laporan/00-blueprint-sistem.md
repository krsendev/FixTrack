# Blueprint Sistem: FixTrack (Sistem Informasi Manajemen Servis & Tracking Perbaikan Gadget)

Dokumen ini menjadi pegangan utama selama proses coding *step-by-step* dan nantinya menjadi bagian dari bab Analisis & Perancangan di laporan akhir.

---

## 1. Gambaran Umum & Batasan Masalah
**FixTrack** adalah aplikasi web untuk mengelola operasional jasa servis gadget/elektronik (Smartphone, Laptop, Tablet, PC) mulai dari pendaftaran unit masuk, penugasan teknisi, diagnosa & persetujuan estimasi biaya oleh pelanggan, pencatatan progres & pemakaian sparepart, hingga pembayaran, garansi, dan pelaporan pendapatan.

### Batasan Sistem (Skala Menengah)
- Menggunakan **3 Role Pengguna**: `admin` (Admin/Kasir), `technician` (Teknisi), dan `customer` (Pelanggan).
- Pelanggan dapat mengajukan permintaan servis online maupun didaftarkan langsung (*walk-in*) oleh Admin.
- Setiap tiket servis memiliki **Kode Tiket unik** (`SRV-YYYYMMDD-XXX`) yang bisa dilacak melalui dashboard pelanggan maupun halaman **Lacak Publik**.
- Perbaikan tidak dilanjutkan sebelum pelanggan menyetujui estimasi biaya hasil diagnosa teknisi (`waiting_approval` -> `in_progress` atau `cancelled`).
- Pengurangan stok sparepart terjadi secara atomik saat teknisi mencatat penggunaan komponen pada tiket servis.

---

## 2. Daftar Kebutuhan Fungsional (Functional Requirements)

### A. Publik & Autentikasi
- **FR-01:** Pengguna dapat melakukan registrasi akun sebagai Pelanggan dan login ke sistem sesuai role masing-masing.
- **FR-02:** Pengunjung publik dapat melacak status progres tiket servis secara ringkas menggunakan `ticket_code` tanpa login.

### B. Admin / Kasir (`admin`)
- **FR-03:** Mengelola Master Kategori Perangkat (`device_categories`), Katalog Jasa Servis (`service_catalogs`), Data Sparepart (`spare_parts`), dan Akun Teknisi (`users` role `technician`).
- **FR-04:** Melihat seluruh tiket masuk, membuat tiket *walk-in*, dan menugaskan teknisi ke tiket servis.
- **FR-05:** Memproses pembayaran (`payments`) dengan metode `cash`, `transfer`, atau `qris`, memberikan diskon opsional, serta mencetak nota pembayaran & garansi.
- **FR-06:** Melihat dan mencetak laporan rekap servis & pendapatan berdasarkan rentang tanggal, kategori perangkat, dan status.

### C. Teknisi (`technician`)
- **FR-07:** Melihat daftar tiket servis yang ditugaskan kepadanya.
- **FR-08:** Menginput hasil diagnosa kerusakan dan estimasi biaya, lalu mengirimkannya untuk persetujuan pelanggan.
- **FR-09:** Mencatat log progres pengerjaan (`service_logs`), menambahkan rincian jasa (`service_order_items`), dan mencatat pemakaian sparepart (`service_order_parts`) yang otomatis mengurangi stok.
- **FR-10:** Mengubah status pengerjaan hingga unit siap diambil (`ready_for_pickup`).

### D. Pelanggan (`customer`)
- **FR-11:** Mengajukan permintaan servis baru (memilih kategori perangkat, merek, model, nomor seri opsional, dan keluhan).
- **FR-12:** Menyetujui atau menolak estimasi biaya hasil diagnosa teknisi.
- **FR-13:** Memantau timeline progres servis secara real-time dan melihat riwayat servis beserta detail nota pembayarannya.

---

## 3. Aturan Transisi Status Tiket (`service_orders.status`)

| Status | Makna | Aktor Pemicu | Status Tujuan yang Valid |
| :--- | :--- | :--- | :--- |
| `pending` | Tiket baru dibuat, menunggu penugasan / pengecekan | Customer / Admin | `diagnosing`, `cancelled` |
| `diagnosing` | Teknisi ditugaskan & sedang mengecek unit | Admin / Technician | `waiting_approval`, `cancelled` |
| `waiting_approval` | Diagnosa & estimasi biaya selesai, menunggu keputusan pelanggan | Technician | `in_progress` (jika disetujui), `cancelled` (jika ditolak) |
| `in_progress` | Pelanggan setuju, teknisi sedang memperbaiki unit | Customer / Technician | `ready_for_pickup` |
| `ready_for_pickup` | Perbaikan selesai, menunggu pembayaran & pengambilan | Technician | `completed` |
| `completed` | Pembayaran lunas (`paid`) & unit selesai diserahkan | Admin | *(Final)* |
| `cancelled` | Servis dibatalkan sebelum pengerjaan atau estimasi ditolak | Customer / Admin | *(Final)* |
