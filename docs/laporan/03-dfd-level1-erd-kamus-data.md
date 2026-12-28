# DFD Level 1, Kamus Data ERD & Skenario Use Case

Dokumen ini melengkapi [01-flowchart-dfd-erd-usecase.md](./01-flowchart-dfd-erd-usecase.md) agar seluruh kebutuhan teori & detail laporan terpenuhi.

---

## 1. DFD Level 1 (Dekomposisi Proses Utama 3.0 — Diagnosa, Approval & Perbaikan)

```mermaid
flowchart TB
    Teknisi["Teknisi"]
    Pelanggan["Pelanggan"]

    P31(("3.1 Input Diagnosa & Estimasi"))
    P32(("3.2 Persetujuan Pelanggan"))
    P33(("3.3 Pencatatan Jasa & Sparepart"))
    P34(("3.4 Penyelesaian & Log Progres"))

    DS2[("D2: Service Catalogs")]
    DS3[("D3: Spare Parts")]
    DS4[("D4: Service Orders & Logs")]

    Teknisi -- "Catatan diagnosa, estimasi biaya & target selesai" --> P31
    P31 -- "Update diagnosis_notes, status=waiting_approval" --> DS4
    P31 -- "Estimasi biaya" --> Pelanggan

    Pelanggan -- "Keputusan setuju / tolak" --> P32
    P32 -- "Update approval_status & status (in_progress/cancelled)" --> DS4

    DS2 -- "Tarif dasar jasa" --> P33
    DS3 -- "Cek & kunci stok" --> P33
    Teknisi -- "Item jasa & jumlah sparepart" --> P33
    P33 -- "Pengurangan stok atomik" --> DS3
    P33 -- "Rincian biaya jasa & part" --> DS4

    Teknisi -- "Catatan progres / tanda siap diambil" --> P34
    P34 -- "Simpan service_logs & status=ready_for_pickup" --> DS4
    P34 -- "Notifikasi status tracking" --> Pelanggan
```

---

## 2. Kamus Data ERD (9 Tabel PostgreSQL Aktual)

### 2.1 `users`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik pengguna |
| `name` | `varchar(255)` | Nama lengkap |
| `email` | `varchar(255)` (UNIQUE) | Email login |
| `password` | `varchar(255)` | Kata sandi ter-hash |
| `role` | `varchar(20)` | Peran: `admin`, `technician`, `customer` (default `customer`) |
| `phone` | `varchar(25)` (nullable) | Nomor telepon |
| `address` | `text` (nullable) | Alamat pengguna |

### 2.2 `device_categories`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik kategori |
| `name` | `varchar(100)` | Nama kategori (Smartphone, Laptop, Tablet, PC Desktop) |
| `slug` | `varchar(120)` (UNIQUE) | Identifier ramah URL |
| `description` | `text` (nullable) | Keterangan kategori |

### 2.3 `service_catalogs`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik jasa standar |
| `device_category_id` | `bigint` (FK -> `device_categories.id`) | Kategori perangkat terkait (`cascadeOnDelete`) |
| `name` | `varchar(150)` | Nama jasa servis |
| `base_price` | `decimal(12,2)` | Tarif dasar jasa |
| `estimated_duration_hours` | `integer` | Estimasi durasi pengerjaan dalam jam |
| `description` | `text` (nullable) | Penjelasan layanan |

### 2.4 `spare_parts`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik suku cadang |
| `sku` | `varchar(50)` (UNIQUE) | Kode unik inventaris |
| `name` | `varchar(150)` | Nama sparepart |
| `stock` | `integer` | Jumlah stok tersedia (default 0) |
| `unit_price` | `decimal(12,2)` | Harga satuan jual |
| `min_stock_alert` | `integer` | Ambang peringatan stok menipis (default 5) |

### 2.5 `service_orders`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik tiket servis |
| `ticket_code` | `varchar(30)` (UNIQUE) | Kode tracking publik (`SRV-YYYYMMDD-XXX`) |
| `customer_id` | `bigint` (FK -> `users.id`) | Pelanggan pemilik perangkat |
| `technician_id` | `bigint` (FK -> `users.id`, nullable) | Teknisi yang ditugaskan |
| `device_category_id` | `bigint` (FK -> `device_categories.id`) | Kategori perangkat (`restrictOnDelete`) |
| `device_brand` | `varchar(100)` | Merek perangkat |
| `device_model` | `varchar(100)` | Tipe / model perangkat |
| `serial_number` | `varchar(100)` (nullable) | Nomor seri / IMEI |
| `problem_description` | `text` | Keluhan awal pelanggan |
| `diagnosis_notes` | `text` (nullable) | Hasil diagnosa teknisi |
| `estimated_cost` | `decimal(12,2)` (nullable) | Estimasi biaya perbaikan |
| `approval_status` | `varchar(20)` | `pending`, `approved`, `rejected` |
| `status` | `varchar(30)` | `pending`, `diagnosing`, `waiting_approval`, `in_progress`, `ready_for_pickup`, `completed`, `cancelled` |
| `warranty_days` | `integer` | Durasi garansi dalam hari (default 30) |
| `estimated_completion_at` | `timestamp` (nullable) | Target selesai |
| `completed_at` | `timestamp` (nullable) | Waktu lunas & selesai |

### 2.6 `service_order_items`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik baris jasa |
| `service_order_id` | `bigint` (FK -> `service_orders.id`) | Tiket terkait |
| `service_catalog_id` | `bigint` (FK -> `service_catalogs.id`, nullable) | Opsional referensi katalog |
| `description` | `varchar(255)` | Nama/deskripsi jasa |
| `fee` | `decimal(12,2)` | Biaya jasa aktual |

### 2.7 `service_order_parts`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik pemakaian part |
| `service_order_id` | `bigint` (FK -> `service_orders.id`) | Tiket terkait |
| `spare_part_id` | `bigint` (FK -> `spare_parts.id`) | Referensi master part (`restrictOnDelete`) |
| `quantity` | `integer` | Jumlah unit terpakai |
| `unit_price` | `decimal(12,2)` | Snapshot harga satuan saat transaksi |
| `subtotal` | `decimal(12,2)` | `quantity × unit_price` |

### 2.8 `service_logs`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik log histori |
| `service_order_id` | `bigint` (FK -> `service_orders.id`) | Tiket terkait |
| `user_id` | `bigint` (FK -> `users.id`, nullable) | Aktor yang memicu perubahan |
| `status_snapshot` | `varchar(30)` | Status tiket saat log dibuat |
| `note` | `text` | Deskripsi progres / peristiwa |

### 2.9 `payments`
| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `bigint` (PK) | Identitas unik pembayaran |
| `service_order_id` | `bigint` (FK -> `service_orders.id`, UNIQUE) | Relasi 1-to-1 ke tiket servis |
| `invoice_number` | `varchar(30)` (UNIQUE) | Nomor invoice (`INV-YYYYMMDD-XXX`) |
| `service_total` | `decimal(12,2)` | Total biaya jasa |
| `parts_total` | `decimal(12,2)` | Total biaya sparepart |
| `discount` | `decimal(12,2)` | Potongan diskon |
| `total_amount` | `decimal(12,2)` | Total akhir yang dibayar |
| `payment_method` | `varchar(20)` | `cash`, `transfer`, `qris` |
| `status` | `varchar(20)` | `unpaid`, `paid` |
| `paid_at` | `timestamp` (nullable) | Waktu pelunasan |
| `processed_by` | `bigint` (FK -> `users.id`, nullable) | Admin/Kasir pemroses |

---

## 3. Skenario Use Case Utama (Ringkasan)
| Kode | Use Case | Aktor | Kondisi Awal | Hasil Akhir |
| :--- | :--- | :--- | :--- | :--- |
| UC-01 | Registrasi & Login | Semua Aktor | Pengguna belum login | Session aktif, redirect ke dashboard sesuai role |
| UC-02 | Lacak Status Tiket Publik | Publik / Pelanggan | Memiliki `ticket_code` | Tampil stepper, diagnosa, estimasi & timeline tanpa data pribadi |
| UC-03 | Ajukan Permintaan Servis | Pelanggan / Admin | Login sebagai `customer`/`admin` | Tiket baru `SRV-...` terbentuk + log awal tercatat |
| UC-04 | Tugaskan Teknisi | Admin | Tiket berstatus belum selesai | `technician_id` terisi, status berubah menjadi `diagnosing` |
| UC-05 | Input Diagnosa & Estimasi | Teknisi | Tiket ditugaskan kepadanya | `diagnosis_notes` & `estimated_cost` tersimpan, status `waiting_approval` |
| UC-06 | Setujui / Tolak Estimasi | Pelanggan | Status tiket `waiting_approval` | Status menjadi `in_progress` (setuju) atau `cancelled` (tolak) |
| UC-07 | Catat Jasa, Sparepart & Progres | Teknisi | Status `in_progress` / `ready_for_pickup` | Stok sparepart berkurang atomik & timeline bertambah |
| UC-08 | Proses Pembayaran & Nota Garansi | Admin | Status `ready_for_pickup` | Record `payments` berstatus `paid`, tiket `completed`, nota siap cetak |
| UC-09 | Laporan & Export CSV | Admin | Login sebagai `admin` | KPI, rekap kategori, tabel transaksi & file CSV terunduh |
