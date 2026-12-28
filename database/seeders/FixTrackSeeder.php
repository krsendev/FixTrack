<?php

namespace Database\Seeders;

use App\Models\DeviceCategory;
use App\Models\Payment;
use App\Models\ServiceCatalog;
use App\Models\ServiceLog;
use App\Models\ServiceOrder;
use App\Models\ServiceOrderItem;
use App\Models\ServiceOrderPart;
use App\Models\SparePart;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class FixTrackSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Akun Demo (3 Role)
        $users = [
            ['name' => 'Admin FixTrack', 'email' => 'admin@fixtrack.test', 'role' => 'admin', 'phone' => '08110000001'],
            ['name' => 'Budi Santoso (Teknisi)', 'email' => 'budi.tech@fixtrack.test', 'role' => 'technician', 'phone' => '08120000001'],
            ['name' => 'Sari Wijaya (Teknisi)', 'email' => 'sari.tech@fixtrack.test', 'role' => 'technician', 'phone' => '08120000002'],
            ['name' => 'Andi Pratama', 'email' => 'andi@fixtrack.test', 'role' => 'customer', 'phone' => '08130000001'],
            ['name' => 'Rina Kusuma', 'email' => 'rina@fixtrack.test', 'role' => 'customer', 'phone' => '08130000002'],
        ];

        $userMap = [];
        foreach ($users as $data) {
            $userMap[$data['email']] = User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password'),
                    'role' => $data['role'],
                    'phone' => $data['phone'],
                    'address' => 'Jl. Dipatiukur No. 10, Bandung',
                ]
            );
        }

        // 2. Kategori Perangkat
        $smartphone = DeviceCategory::updateOrCreate(['slug' => 'smartphone'], ['name' => 'Smartphone', 'description' => 'HP Android dan iPhone']);
        $laptop = DeviceCategory::updateOrCreate(['slug' => 'laptop'], ['name' => 'Laptop', 'description' => 'Notebook, Ultrabook, dan MacBook']);
        $tablet = DeviceCategory::updateOrCreate(['slug' => 'tablet'], ['name' => 'Tablet', 'description' => 'iPad dan Tablet Android']);
        $pc = DeviceCategory::updateOrCreate(['slug' => 'pc-desktop'], ['name' => 'PC Desktop', 'description' => 'Komputer rakitan dan AIO']);

        // 3. Katalog Jasa Servis
        $catalogs = [
            [$smartphone->id, 'Ganti Layar LCD / Touchscreen', 150000, 4, 'Jasa pemasangan layar baru (belum termasuk harga part)'],
            [$smartphone->id, 'Ganti Baterai Smartphone', 75000, 2, 'Penggantian baterai dan kalibrasi daya'],
            [$laptop->id, 'Deep Cleaning & Repaste Thermal', 120000, 3, 'Pembersihan debu fan & ganti pasta prosesor'],
            [$laptop->id, 'Install Ulang OS & Driver', 100000, 2, 'Instalasi Windows/Linux beserta driver standar'],
            [$tablet->id, 'Perbaikan Port Charging', 135000, 4, 'Pembersihan atau penggantian konektor charger'],
            [$pc->id, 'Upgrade SSD/RAM & Optimasi', 100000, 2, 'Pemasangan komponen dan migrasi sistem'],
        ];

        $catalogMap = [];
        foreach ($catalogs as [$catId, $name, $price, $hours, $desc]) {
            $catalogMap[$name] = ServiceCatalog::updateOrCreate(
                ['device_category_id' => $catId, 'name' => $name],
                ['base_price' => $price, 'estimated_duration_hours' => $hours, 'description' => $desc]
            );
        }

        // 4. Master Sparepart (1 item dibuat low stock untuk uji alert)
        $parts = [
            ['SKU-LCD-01', 'LCD OLED Universal 6.5"', 12, 450000, 5],
            ['SKU-BAT-01', 'Baterai Li-Ion 5000mAh', 18, 180000, 5],
            ['SKU-PST-01', 'Thermal Paste Pro 4g', 4, 95000, 5],
            ['SKU-SSD-512', 'SSD NVMe M.2 512GB', 9, 650000, 3],
            ['SKU-RAM-8G', 'RAM DDR4 8GB SODIMM', 15, 320000, 4],
        ];

        $partMap = [];
        foreach ($parts as [$sku, $name, $stock, $price, $alert]) {
            $partMap[$sku] = SparePart::updateOrCreate(
                ['sku' => $sku],
                ['name' => $name, 'stock' => $stock, 'unit_price' => $price, 'min_stock_alert' => $alert]
            );
        }

        // 5. Sampel Tiket Servis (idempoten: hanya dibuat jika ticket_code belum ada)
        $admin = $userMap['admin@fixtrack.test'];
        $budi = $userMap['budi.tech@fixtrack.test'];
        $sari = $userMap['sari.tech@fixtrack.test'];
        $andi = $userMap['andi@fixtrack.test'];
        $rina = $userMap['rina@fixtrack.test'];

        // Sampel 1: Selesai & Lunas
        if (! ServiceOrder::where('ticket_code', 'SRV-20261224-001')->exists()) {
            $order1 = ServiceOrder::create([
                'ticket_code' => 'SRV-20261224-001',
                'customer_id' => $andi->id,
                'technician_id' => $budi->id,
                'device_category_id' => $smartphone->id,
                'device_brand' => 'Samsung',
                'device_model' => 'Galaxy S23',
                'serial_number' => 'SN-S23-98412',
                'problem_description' => 'Layar retak dan sebagian touchscreen tidak merespons setelah terjatuh.',
                'diagnosis_notes' => 'Modul LCD mengalami keretakan fisik. Perlu penggantian satu set panel OLED.',
                'estimated_cost' => 600000,
                'approval_status' => 'approved',
                'status' => 'completed',
                'warranty_days' => 30,
                'estimated_completion_at' => now()->subDays(3),
                'completed_at' => now()->subDays(2),
            ]);

            $item = $catalogMap['Ganti Layar LCD / Touchscreen'];
            ServiceOrderItem::create([
                'service_order_id' => $order1->id,
                'service_catalog_id' => $item->id,
                'description' => $item->name,
                'fee' => 150000,
            ]);

            $lcd = $partMap['SKU-LCD-01'];
            ServiceOrderPart::create([
                'service_order_id' => $order1->id,
                'spare_part_id' => $lcd->id,
                'quantity' => 1,
                'unit_price' => $lcd->unit_price,
                'subtotal' => $lcd->unit_price,
            ]);

            Payment::create([
                'service_order_id' => $order1->id,
                'invoice_number' => 'INV-20261224-001',
                'service_total' => 150000,
                'parts_total' => 450000,
                'discount' => 0,
                'total_amount' => 600000,
                'payment_method' => 'qris',
                'status' => 'paid',
                'paid_at' => now()->subDays(2),
                'processed_by' => $admin->id,
            ]);

            ServiceLog::insert([
                ['service_order_id' => $order1->id, 'user_id' => $andi->id, 'status_snapshot' => 'pending', 'note' => 'Tiket servis diajukan secara online.', 'created_at' => now()->subDays(4), 'updated_at' => now()->subDays(4)],
                ['service_order_id' => $order1->id, 'user_id' => $admin->id, 'status_snapshot' => 'diagnosing', 'note' => 'Teknisi Budi Santoso ditugaskan.', 'created_at' => now()->subDays(4)->addHours(1), 'updated_at' => now()->subDays(4)->addHours(1)],
                ['service_order_id' => $order1->id, 'user_id' => $budi->id, 'status_snapshot' => 'waiting_approval', 'note' => 'Diagnosa selesai. Estimasi biaya Rp 600.000.', 'created_at' => now()->subDays(3)->subHours(5), 'updated_at' => now()->subDays(3)->subHours(5)],
                ['service_order_id' => $order1->id, 'user_id' => $andi->id, 'status_snapshot' => 'in_progress', 'note' => 'Pelanggan menyetujui estimasi biaya.', 'created_at' => now()->subDays(3)->subHours(3), 'updated_at' => now()->subDays(3)->subHours(3)],
                ['service_order_id' => $order1->id, 'user_id' => $budi->id, 'status_snapshot' => 'ready_for_pickup', 'note' => 'LCD baru telah dipasang dan lolos uji sentuh & warna.', 'created_at' => now()->subDays(2)->subHours(4), 'updated_at' => now()->subDays(2)->subHours(4)],
                ['service_order_id' => $order1->id, 'user_id' => $admin->id, 'status_snapshot' => 'completed', 'note' => 'Pembayaran lunas via QRIS (INV-20261224-001). Garansi aktif 30 hari.', 'created_at' => now()->subDays(2), 'updated_at' => now()->subDays(2)],
            ]);
        }

        // Sampel 2: Siap Diambil / Menunggu Pembayaran
        if (! ServiceOrder::where('ticket_code', 'SRV-20261226-001')->exists()) {
            $order2 = ServiceOrder::create([
                'ticket_code' => 'SRV-20261226-001',
                'customer_id' => $rina->id,
                'technician_id' => $sari->id,
                'device_category_id' => $laptop->id,
                'device_brand' => 'Lenovo',
                'device_model' => 'ThinkPad X1 Carbon',
                'serial_number' => 'PF3K92X',
                'problem_description' => 'Laptop cepat panas, suara kipas bising, dan performa melambat saat meeting.',
                'diagnosis_notes' => 'Ventilasi fan tertutup debu dan thermal paste mengering.',
                'estimated_cost' => 215000,
                'approval_status' => 'approved',
                'status' => 'ready_for_pickup',
                'warranty_days' => 30,
                'estimated_completion_at' => now()->subHours(4),
            ]);

            $clean = $catalogMap['Deep Cleaning & Repaste Thermal'];
            ServiceOrderItem::create([
                'service_order_id' => $order2->id,
                'service_catalog_id' => $clean->id,
                'description' => $clean->name,
                'fee' => 120000,
            ]);

            $paste = $partMap['SKU-PST-01'];
            ServiceOrderPart::create([
                'service_order_id' => $order2->id,
                'spare_part_id' => $paste->id,
                'quantity' => 1,
                'unit_price' => $paste->unit_price,
                'subtotal' => $paste->unit_price,
            ]);

            ServiceLog::insert([
                ['service_order_id' => $order2->id, 'user_id' => $rina->id, 'status_snapshot' => 'pending', 'note' => 'Tiket servis diajukan secara online.', 'created_at' => now()->subDays(2), 'updated_at' => now()->subDays(2)],
                ['service_order_id' => $order2->id, 'user_id' => $sari->id, 'status_snapshot' => 'waiting_approval', 'note' => 'Diagnosa selesai. Estimasi biaya Rp 215.000.', 'created_at' => now()->subDays(1)->subHours(6), 'updated_at' => now()->subDays(1)->subHours(6)],
                ['service_order_id' => $order2->id, 'user_id' => $rina->id, 'status_snapshot' => 'in_progress', 'note' => 'Pelanggan menyetujui estimasi biaya.', 'created_at' => now()->subDays(1)->subHours(4), 'updated_at' => now()->subDays(1)->subHours(4)],
                ['service_order_id' => $order2->id, 'user_id' => $sari->id, 'status_snapshot' => 'ready_for_pickup', 'note' => 'Deep cleaning & repaste selesai. Suhu stabil di 48°C idle. Siap diambil.', 'created_at' => now()->subHours(2), 'updated_at' => now()->subHours(2)],
            ]);
        }

        // Sampel 3: Sedang Dikerjakan
        if (! ServiceOrder::where('ticket_code', 'SRV-20261227-001')->exists()) {
            $order3 = ServiceOrder::create([
                'ticket_code' => 'SRV-20261227-001',
                'customer_id' => $andi->id,
                'technician_id' => $budi->id,
                'device_category_id' => $laptop->id,
                'device_brand' => 'ASUS',
                'device_model' => 'ZenBook 14 OLED',
                'problem_description' => 'Penyimpanan hampir penuh, minta upgrade ke SSD NVMe 512GB dan migrasi data.',
                'diagnosis_notes' => 'Slot M.2 tersedia dan mendukung NVMe Gen 4. Data lama aman untuk dikloning.',
                'estimated_cost' => 750000,
                'approval_status' => 'approved',
                'status' => 'in_progress',
                'warranty_days' => 60,
                'estimated_completion_at' => now()->addDay(),
            ]);

            $upgrade = $catalogMap['Upgrade SSD/RAM & Optimasi'];
            ServiceOrderItem::create([
                'service_order_id' => $order3->id,
                'service_catalog_id' => $upgrade->id,
                'description' => $upgrade->name,
                'fee' => 100000,
            ]);

            $ssd = $partMap['SKU-SSD-512'];
            ServiceOrderPart::create([
                'service_order_id' => $order3->id,
                'spare_part_id' => $ssd->id,
                'quantity' => 1,
                'unit_price' => $ssd->unit_price,
                'subtotal' => $ssd->unit_price,
            ]);

            ServiceLog::insert([
                ['service_order_id' => $order3->id, 'user_id' => $andi->id, 'status_snapshot' => 'pending', 'note' => 'Tiket servis diajukan secara online.', 'created_at' => now()->subDay(), 'updated_at' => now()->subDay()],
                ['service_order_id' => $order3->id, 'user_id' => $budi->id, 'status_snapshot' => 'in_progress', 'note' => 'Sedang melakukan kloning partisi Windows ke SSD NVMe 512GB.', 'created_at' => now()->subHours(3), 'updated_at' => now()->subHours(3)],
            ]);
        }

        // Sampel 4: Menunggu Persetujuan Pelanggan
        if (! ServiceOrder::where('ticket_code', 'SRV-20261228-001')->exists()) {
            $order4 = ServiceOrder::create([
                'ticket_code' => 'SRV-20261228-001',
                'customer_id' => $rina->id,
                'technician_id' => $sari->id,
                'device_category_id' => $tablet->id,
                'device_brand' => 'Apple',
                'device_model' => 'iPad Air 5',
                'problem_description' => 'Tidak mau mengisi daya meski sudah ganti kabel dan kepala charger.',
                'diagnosis_notes' => 'Pin konektor USB-C mengalami korosi ringan dan jalur daya harus diservis ulang.',
                'estimated_cost' => 135000,
                'approval_status' => 'pending',
                'status' => 'waiting_approval',
                'warranty_days' => 30,
                'estimated_completion_at' => now()->addDays(2),
            ]);

            ServiceLog::insert([
                ['service_order_id' => $order4->id, 'user_id' => $rina->id, 'status_snapshot' => 'pending', 'note' => 'Tiket servis diajukan secara online.', 'created_at' => now()->subHours(5), 'updated_at' => now()->subHours(5)],
                ['service_order_id' => $order4->id, 'user_id' => $sari->id, 'status_snapshot' => 'waiting_approval', 'note' => 'Diagnosa selesai. Estimasi biaya Rp 135.000. Menunggu persetujuan pelanggan.', 'created_at' => now()->subHours(1), 'updated_at' => now()->subHours(1)],
            ]);
        }

        // Sampel 5: Tiket Baru (Menunggu Penugasan Admin)
        if (! ServiceOrder::where('ticket_code', 'SRV-20261228-002')->exists()) {
            $order5 = ServiceOrder::create([
                'ticket_code' => 'SRV-20261228-002',
                'customer_id' => $andi->id,
                'technician_id' => null,
                'device_category_id' => $pc->id,
                'device_brand' => 'Custom Build',
                'device_model' => 'Workstation Ryzen 5',
                'problem_description' => 'PC sering restart sendiri dan muncul BSOD saat render video.',
                'approval_status' => 'pending',
                'status' => 'pending',
                'warranty_days' => 30,
            ]);

            ServiceLog::create([
                'service_order_id' => $order5->id,
                'user_id' => $andi->id,
                'status_snapshot' => 'pending',
                'note' => 'Tiket servis baru berhasil dibuat dan menunggu penugasan teknisi.',
            ]);
        }
    }
}
