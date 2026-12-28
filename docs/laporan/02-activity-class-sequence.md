# Activity Diagram, Class Diagram & Sequence Diagram (Implementasi Aktual FixTrack)

Seluruh diagram di dokumen ini mencerminkan **class, method, tabel, dan alur aktual** pada kode proyek FixTrack.

---

## 1. Activity Diagram

### 1.1 Activity Diagram — Pengajuan Servis & Penugasan Teknisi
```mermaid
flowchart TD
    Start(["Mulai"]) --> A["Pelanggan Login / Admin Buka Menu Walk-in"]
    A --> B["Isi Data Perangkat & Keluhan"]
    B --> C{"Validasi FormRequest Lolos?"}
    C -- Tidak --> D["Tampilkan Pesan Error Validasi"]
    D --> B
    C -- Ya --> E["ServiceOrderService Generate ticket_code (SRV-YYYYMMDD-XXX)"]
    E --> F["Simpan service_orders (pending) & service_logs awal"]
    F --> G{"Dibuat Walk-in dengan Teknisi?"}
    G -- Ya --> H["Status Langsung: diagnosing"]
    G -- Tidak --> I["Admin Memilih & Menugaskan Teknisi"]
    I --> J["Status: diagnosing & Catat service_logs"]
    H --> End(["Selesai"])
    J --> End
```
**Penjelasan:** Diagram ini memodelkan alur pendaftaran unit masuk baik secara online oleh Pelanggan maupun *walk-in* oleh Admin. Setiap tiket wajib lolos validasi `FormRequest` sebelum `ServiceOrderService` menghasilkan `ticket_code` unik dan mencatat riwayat log pertama.

### 1.2 Activity Diagram — Diagnosa, Persetujuan Pelanggan & Perbaikan
```mermaid
flowchart TD
    Start(["Mulai"]) --> A["Teknisi Membuka Workbench Tiket (diagnosing)"]
    A --> B["Input Hasil Diagnosa & Estimasi Biaya"]
    B --> C["Status: waiting_approval & Catat Log"]
    C --> D{"Pelanggan Setujui Estimasi?"}
    D -- Tolak --> E["approval_status: rejected, status: cancelled"]
    E --> End(["Selesai"])
    D -- Setuju --> F["approval_status: approved, status: in_progress"]
    F --> G["Teknisi Tambah Rincian Jasa / Catat Log"]
    G --> H{"Perlu Sparepart?"}
    H -- Ya --> I["Cek & Kunci Baris Stok (lockForUpdate)"]
    I --> J{"Stok Mencukupi?"}
    J -- Tidak --> K["Tampilkan Error Validasi Stok"]
    K --> G
    J -- Ya --> L["Kurangi Stok & Simpan service_order_parts"]
    H -- Tidak --> M["Uji Perangkat Selesai"]
    L --> M
    M --> N["Tandai Siap Diambil (ready_for_pickup)"]
    N --> End
```
**Penjelasan:** Perbaikan tidak dapat berjalan sebelum pelanggan menyetujui estimasi biaya. Pemakaian sparepart dilindungi dengan penguncian baris (`lockForUpdate`) di dalam transaksi database sehingga stok tidak pernah menjadi negatif.

### 1.3 Activity Diagram — Pembayaran, Nota Garansi & Laporan
```mermaid
flowchart TD
    Start(["Mulai"]) --> A["Admin Buka Kasir & Pilih Tiket ready_for_pickup"]
    A --> B["Sistem Hitung Total Jasa + Total Sparepart"]
    B --> C["Admin Pilih Metode (cash/transfer/qris), Diskon & Garansi"]
    C --> D{"Diskon <= Total Kotor?"}
    D -- Tidak --> E["Tampilkan Error Validasi Diskon"]
    E --> C
    D -- Ya --> F["Simpan payments (paid) & Generate invoice_number"]
    F --> G["Update service_orders: completed & completed_at"]
    G --> H["Catat service_logs Pelunasan"]
    H --> I["Tampilkan Nota Garansi Print-Friendly"]
    I --> End(["Selesai"])
```
**Penjelasan:** Kalkulasi tagihan dihitung ulang secara server-side di `PaymentService` agar nominal bayar tidak dapat dimanipulasi dari sisi browser. Setelah lunas, status tiket menjadi `completed` dan nota garansi tersedia bagi Admin maupun Pelanggan pemilik tiket.

---

## 2. Class Diagram (Aktual: Model, Service, Controller & Middleware)

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        +string role
        +string phone
        +string address
        +isAdmin() bool
        +isTechnician() bool
        +isCustomer() bool
        +customerOrders() HasMany
        +technicianOrders() HasMany
        +serviceLogs() HasMany
        +processedPayments() HasMany
    }

    class DeviceCategory {
        +int id
        +string name
        +string slug
        +string description
        +serviceCatalogs() HasMany
        +serviceOrders() HasMany
    }

    class ServiceCatalog {
        +int id
        +int device_category_id
        +string name
        +decimal base_price
        +int estimated_duration_hours
        +deviceCategory() BelongsTo
        +serviceOrderItems() HasMany
    }

    class SparePart {
        +int id
        +string sku
        +string name
        +int stock
        +decimal unit_price
        +int min_stock_alert
        +isLowStock() bool
        +serviceOrderParts() HasMany
    }

    class ServiceOrder {
        +int id
        +string ticket_code
        +int customer_id
        +int technician_id
        +int device_category_id
        +string device_brand
        +string device_model
        +string serial_number
        +string problem_description
        +string diagnosis_notes
        +decimal estimated_cost
        +string approval_status
        +string status
        +int warranty_days
        +customer() BelongsTo
        +technician() BelongsTo
        +deviceCategory() BelongsTo
        +items() HasMany
        +parts() HasMany
        +logs() HasMany
        +payment() HasOne
    }

    class ServiceOrderItem {
        +int id
        +int service_order_id
        +int service_catalog_id
        +string description
        +decimal fee
        +serviceOrder() BelongsTo
        +serviceCatalog() BelongsTo
    }

    class ServiceOrderPart {
        +int id
        +int service_order_id
        +int spare_part_id
        +int quantity
        +decimal unit_price
        +decimal subtotal
        +serviceOrder() BelongsTo
        +sparePart() BelongsTo
    }

    class ServiceLog {
        +int id
        +int service_order_id
        +int user_id
        +string status_snapshot
        +string note
        +serviceOrder() BelongsTo
        +user() BelongsTo
    }

    class Payment {
        +int id
        +int service_order_id
        +string invoice_number
        +decimal service_total
        +decimal parts_total
        +decimal discount
        +decimal total_amount
        +string payment_method
        +string status
        +datetime paid_at
        +int processed_by
        +isPaid() bool
        +serviceOrder() BelongsTo
        +processor() BelongsTo
    }

    class ServiceOrderService {
        +generateTicketCode() string
        +createOrder(customer, data, actor) ServiceOrder
        +assignTechnician(order, tech, admin) ServiceOrder
        +submitDiagnosis(order, tech, data) ServiceOrder
        +respondApproval(order, customer, approved) ServiceOrder
        +cancelOrder(order, actor, reason) ServiceOrder
        +markReadyForPickup(order, tech) ServiceOrder
        +addProgressLog(order, actor, note) ServiceLog
    }

    class RepairExecutionService {
        +addServiceItem(order, actor, data) ServiceOrderItem
        +removeServiceItem(order, item, actor) void
        +addSparePart(order, actor, partId, qty) ServiceOrderPart
        +removeSparePart(order, orderPart, actor) void
    }

    class PaymentService {
        +generateInvoiceNumber() string
        +calculateTotals(order) array
        +processPayment(order, admin, data) Payment
    }

    class EnsureUserHasRole {
        +handle(request, next, roles) Response
    }

    User "1" --> "0..*" ServiceOrder : customer
    User "1" --> "0..*" ServiceOrder : technician
    DeviceCategory "1" --> "0..*" ServiceCatalog
    DeviceCategory "1" --> "0..*" ServiceOrder
    ServiceOrder "1" --> "0..*" ServiceOrderItem
    ServiceCatalog "0..1" --> "0..*" ServiceOrderItem
    ServiceOrder "1" --> "0..*" ServiceOrderPart
    SparePart "1" --> "0..*" ServiceOrderPart
    ServiceOrder "1" --> "0..*" ServiceLog
    User "0..1" --> "0..*" ServiceLog
    ServiceOrder "1" --> "0..1" Payment
    User "0..1" --> "0..*" Payment : processor
    RepairExecutionService ..> ServiceOrderService : uses
    PaymentService ..> ServiceOrderService : uses
    ServiceOrderService ..> ServiceOrder : manages
    RepairExecutionService ..> SparePart : locks & updates
    PaymentService ..> Payment : creates
```

**Penjelasan Class Diagram:**
- **Layer Model (`app/Models/`):** 9 Eloquent Model yang merepresentasikan seluruh tabel PostgreSQL beserta relasi dan helper domain (`isAdmin()`, `isLowStock()`, `isPaid()`).
- **Layer Service (`app/Services/`):** Memisahkan logika bisnis inti (`ServiceOrderService`, `RepairExecutionService`, `PaymentService`) dari Controller sehingga mudah diuji dan dipelihara.
- **Layer HTTP (`app/Http/Controllers/`, `Requests/`, `Middleware/`):** Terdiri dari middleware `EnsureUserHasRole`, `FormRequest` terpisah untuk validasi, dan Controller per role (`Admin/`, `Technician/`, `Customer/`, `PublicTrackController`, `ReceiptController`, `DashboardController`).

---

## 3. Sequence Diagram

### 3.1 Sequence Diagram — Pengajuan Servis Online (Pelanggan)
```mermaid
sequenceDiagram
    actor C as Pelanggan
    participant UI as React (create.tsx)
    participant Ctrl as Customer/ServiceOrderController
    participant Req as StoreServiceOrderRequest
    participant Svc as ServiceOrderService
    participant DB as PostgreSQL

    C->>UI: Isi form perangkat & keluhan
    UI->>Ctrl: POST /customer/service-orders
    Ctrl->>Req: Validasi input & cek role customer
    Req-->>Ctrl: Data tervalidasi
    Ctrl->>Svc: createOrder(customer, data, actor)
    Svc->>DB: BEGIN TRANSACTION
    Svc->>DB: SELECT MAX(ticket_code) hari ini
    DB-->>Svc: Kode terakhir
    Svc->>DB: INSERT service_orders (status: pending)
    Svc->>DB: INSERT service_logs (catatan awal)
    Svc->>DB: COMMIT
    Svc-->>Ctrl: ServiceOrder
    Ctrl-->>UI: Redirect ke detail tiket + flash success
    UI-->>C: Tampilkan kode tiket & stepper
```

### 3.2 Sequence Diagram — Pemakaian Sparepart Atomik (Teknisi)
```mermaid
sequenceDiagram
    actor T as Teknisi
    participant UI as React (workbench show.tsx)
    participant Ctrl as Technician/ServiceOrderController
    participant Svc as RepairExecutionService
    participant DB as PostgreSQL

    T->>UI: Pilih sparepart & jumlah, klik Pakai
    UI->>Ctrl: POST /technician/service-orders/{id}/parts
    Ctrl->>Ctrl: Cek otorisasi teknisi pemilik tugas
    Ctrl->>Svc: addSparePart(order, actor, partId, qty)
    Svc->>DB: BEGIN TRANSACTION
    Svc->>DB: SELECT * FROM spare_parts FOR UPDATE
    alt Stok tidak cukup
        Svc-->>Ctrl: ValidationException (quantity)
        Ctrl-->>UI: Kembali dengan pesan error stok
    else Stok cukup
        Svc->>DB: UPDATE spare_parts SET stock = stock - qty
        Svc->>DB: INSERT service_order_parts (snapshot unit_price)
        Svc->>DB: INSERT service_logs
        Svc->>DB: COMMIT
        Ctrl-->>UI: Redirect back + flash success
    end
    UI-->>T: Tabel rincian & stok terbaru tampil
```

### 3.3 Sequence Diagram — Proses Pembayaran & Nota (Admin/Kasir)
```mermaid
sequenceDiagram
    actor A as Admin / Kasir
    participant UI as React (payments/create.tsx)
    participant Ctrl as Admin/PaymentController
    participant Svc as PaymentService
    participant DB as PostgreSQL

    A->>UI: Pilih metode bayar, diskon & garansi
    UI->>Ctrl: POST /admin/payments/orders/{id}
    Ctrl->>Svc: processPayment(order, admin, data)
    Svc->>DB: BEGIN TRANSACTION
    Svc->>DB: SUM service_order_items & service_order_parts
    Svc->>DB: Validasi diskon <= total kotor
    Svc->>DB: INSERT/UPDATE payments (status: paid, invoice_number)
    Svc->>DB: UPDATE service_orders (status: completed, completed_at)
    Svc->>DB: INSERT service_logs (pelunasan)
    Svc->>DB: COMMIT
    Svc-->>Ctrl: Payment
    Ctrl-->>UI: Redirect ke /payments/{id}/receipt
    UI-->>A: Tampilkan nota garansi print-friendly
```
