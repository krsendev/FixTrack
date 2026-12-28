# Draf Diagram Fondasi (Fase 0): Flowchart, DFD, ERD & Use Case

> Catatan: Ini adalah draf desain awal sebagai pegangan implementasi kode. Pada **Fase 8**, seluruh diagram akan diperiksa ulang dan dilengkapi dengan **Activity Diagram**, **Class Diagram**, **Sequence Diagram**, serta **Halaman Aplikasi** agar 100% sinkron dengan hasil implementasi akhir.

---

## 1. Flowchart Alur Utama Sistem Servis

```mermaid
flowchart TD
    Start(["Mulai"]) --> A["Pelanggan / Admin Input Pengajuan Servis"]
    A --> B["Sistem Buat Tiket (SRV-...) & Status: pending"]
    B --> C["Admin Tugaskan Teknisi -> Status: diagnosing"]
    C --> D["Teknisi Periksa Unit & Input Diagnosa + Estimasi Biaya"]
    D --> E["Status: waiting_approval"]
    E --> F{"Pelanggan Setujui Estimasi?"}
    F -- Tidak --> G["Status: cancelled & Catat Log Pembatalan"]
    G --> End(["Selesai"])
    F -- Ya --> H["Status: in_progress"]
    H --> I["Teknisi Kerjakan Perbaikan, Input Log & Sparepart"]
    I --> J{"Sparepart Cukup?"}
    J -- Tidak --> K["Tampilkan Peringatan Stok / Tambah Stok oleh Admin"]
    K --> I
    J -- Ya --> L["Kurangi Stok Sparepart & Simpan Rincian"]
    L --> M["Teknisi Tandai Siap Diambil (ready_for_pickup)"]
    M --> N["Admin/Kasir Hitung Total Tagihan & Proses Pembayaran"]
    N --> O["Status Pembayaran: paid, Status Servis: completed"]
    O --> P["Cetak Nota & Garansi Servis"]
    P --> End
```

### Penjelasan Flowchart
1. Proses dimulai saat pelanggan (via portal) atau admin (walk-in) mendaftarkan perangkat yang bermasalah. Sistem menghasilkan nomor tiket unik dan mencatat status `pending`.
2. Admin menugaskan teknisi yang sesuai sehingga status berubah menjadi `diagnosing`.
3. Teknisi memeriksa kerusakan perangkat, mencatat hasil diagnosa serta estimasi biaya, lalu mengubah status ke `waiting_approval`.
4. Terdapat percabangan keputusan oleh pelanggan: jika ditolak, servis dibatalkan (`cancelled`); jika disetujui, status masuk ke `in_progress`.
5. Saat pengerjaan, sistem memvalidasi ketersediaan stok sparepart sebelum mengurangi stok dan menyimpan biaya komponen.
6. Setelah unit siap diambil (`ready_for_pickup`), Admin/Kasir menyelesaikan pembayaran hingga status menjadi `completed` dan nota garansi dapat dicetak.

---

## 2. Data Flow Diagram (DFD)

### 2.1 Diagram Konteks (DFD Level 0 / Context Diagram)

```mermaid
flowchart LR
    Pelanggan["Entitas: Pelanggan"] -- "Data Registrasi, Pengajuan Servis, Persetujuan Estimasi" --> Sistem(("0.0 Sistem Informasi FixTrack"))
    Sistem -- "Kode Tiket, Status Tracking, Estimasi Biaya, Nota Servis" --> Pelanggan

    Teknisi["Entitas: Teknisi"] -- "Data Diagnosa, Estimasi, Log Progres, Pemakaian Sparepart" --> Sistem
    Sistem -- "Daftar Tugas Servis, Katalog Jasa & Info Stok Sparepart" --> Teknisi

    Admin["Entitas: Admin / Kasir"] -- "Data Master, Penugasan Teknisi, Data Pembayaran" --> Sistem
    Sistem -- "Daftar Antrean, Tagihan, Nota & Laporan Rekap Servis" --> Admin
```

### 2.2 DFD Level 0 (Penjabaran Proses Utama)

```mermaid
flowchart TB
    Pelanggan["Pelanggan"]
    Teknisi["Teknisi"]
    Admin["Admin / Kasir"]

    P1(("1.0 Manajemen Master & Akun"))
    P2(("2.0 Pendaftaran & Penugasan Servis"))
    P3(("3.0 Diagnosa, Approval & Perbaikan"))
    P4(("4.0 Pembayaran & Pelaporan"))

    DS1[("D1: Users")]
    DS2[("D2: Device Categories & Catalogs")]
    DS3[("D3: Spare Parts")]
    DS4[("D4: Service Orders & Logs")]
    DS5[("D5: Payments")]

    Admin -- "Data Kategori, Jasa, Sparepart, Teknisi" --> P1
    P1 <--> DS1
    P1 <--> DS2
    P1 <--> DS3

    Pelanggan -- "Pengajuan Servis" --> P2
    Admin -- "Tiket Walk-in & Penugasan Teknisi" --> P2
    P2 <--> DS1
    P2 <--> DS2
    P2 --> DS4
    P2 -- "Kode Tiket & Jadwal Tugas" --> Pelanggan
    P2 -- "Tugas Servis" --> Teknisi

    Teknisi -- "Diagnosa, Estimasi, Log, Sparepart" --> P3
    Pelanggan -- "Persetujuan / Penolakan" --> P3
    P3 <--> DS4
    P3 <--> DS3
    P3 <--> DS2
    P3 -- "Status Tracking & Estimasi" --> Pelanggan

    P3 -- "Order Siap Bayar" --> P4
    Admin -- "Input Pembayaran & Filter Laporan" --> P4
    P4 <--> DS4
    P4 <--> DS5
    P4 -- "Nota & Laporan Rekap" --> Admin
    P4 -- "Nota Pembayaran" --> Pelanggan
```

### Penjelasan DFD
- **Diagram Konteks** menggambarkan batas sistem FixTrack sebagai satu proses tunggal (`0.0`) yang berinteraksi dengan 3 entitas eksternal: **Pelanggan**, **Teknisi**, dan **Admin/Kasir**.
- **DFD Level 0** memecah sistem menjadi 4 proses utama: `1.0 Manajemen Master & Akun`, `2.0 Pendaftaran & Penugasan Servis`, `3.0 Diagnosa, Approval & Perbaikan`, dan `4.0 Pembayaran & Pelaporan`, yang terhubung dengan 5 kelompok *data store* (`D1`–`D5`).

---

## 3. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ SERVICE_ORDERS : "customer_id / technician_id"
    DEVICE_CATEGORIES ||--o{ SERVICE_CATALOGS : "memiliki"
    DEVICE_CATEGORIES ||--o{ SERVICE_ORDERS : "mengkategorikan"
    SERVICE_ORDERS ||--o{ SERVICE_ORDER_ITEMS : "memiliki"
    SERVICE_CATALOGS ||--o{ SERVICE_ORDER_ITEMS : "opsional referensi"
    SERVICE_ORDERS ||--o{ SERVICE_ORDER_PARTS : "memakai"
    SPARE_PARTS ||--o{ SERVICE_ORDER_PARTS : "digunakan pada"
    SERVICE_ORDERS ||--o{ SERVICE_LOGS : "merekam progres"
    USERS ||--o{ SERVICE_LOGS : "dicatat oleh"
    SERVICE_ORDERS ||--o| PAYMENTS : "memiliki tagihan"
    USERS ||--o{ PAYMENTS : "processed_by"
```

### Penjelasan Singkat Kardinalitas
- `users` ke `service_orders` (1-to-Many): Satu user pelanggan dapat memiliki banyak order servis, dan satu user teknisi dapat menangani banyak order servis.
- `device_categories` ke `service_catalogs` & `service_orders` (1-to-Many): Satu kategori perangkat (mis. Laptop) memiliki banyak pilihan katalog jasa dan banyak order servis.
- `service_orders` ke `service_order_items` & `service_order_parts` (1-to-Many): Satu order servis dapat memiliki beberapa item jasa dan beberapa sparepart yang digunakan.
- `service_orders` ke `service_logs` (1-to-Many): Setiap perubahan status/progres tercatat sebagai histori log untuk ditampilkan pada timeline tracking.
- `service_orders` ke `payments` (1-to-1): Setiap order yang masuk tahap pembayaran memiliki tepat satu catatan tagihan/invoice.

---

## 4. Use Case Diagram

```mermaid
flowchart LR
    subgraph Actors
        C["Pelanggan"]
        T["Teknisi"]
        A["Admin / Kasir"]
    end

    subgraph FixTrack["Sistem Informasi FixTrack"]
        UC1(("Registrasi & Login"))
        UC2(("Lacak Status Tiket"))
        UC3(("Ajukan Permintaan Servis"))
        UC4(("Setujui / Tolak Estimasi Biaya"))
        UC5(("Lihat Riwayat & Nota Servis"))
        UC6(("Kelola Master Data & Teknisi"))
        UC7(("Tugaskan Teknisi ke Tiket"))
        UC8(("Input Diagnosa & Estimasi"))
        UC9(("Update Log Progres & Sparepart"))
        UC10(("Proses Pembayaran & Cetak Nota"))
        UC11(("Lihat & Cetak Laporan Servis"))
    end

    C --- UC1
    C --- UC2
    C --- UC3
    C --- UC4
    C --- UC5

    T --- UC1
    T --- UC8
    T --- UC9

    A --- UC1
    A --- UC2
    A --- UC3
    A --- UC6
    A --- UC7
    A --- UC10
    A --- UC11
```

### Penjelasan Use Case
- **Pelanggan** fokus pada pendaftaran servis, pelacakan status tiket, memberikan persetujuan estimasi biaya, serta melihat riwayat/nota.
- **Teknisi** fokus pada diagnosa teknis, estimasi biaya, pencatatan log progres, dan pencatatan pemakaian sparepart.
- **Admin/Kasir** mengelola data master, membantu pendaftaran walk-in, mendistribusikan tugas ke teknisi, memproses transaksi kasir, dan mencetak laporan manajerial.
