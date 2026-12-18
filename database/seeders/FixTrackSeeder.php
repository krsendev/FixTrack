<?php

namespace Database\Seeders;

use App\Models\DeviceCategory;
use App\Models\ServiceCatalog;
use App\Models\SparePart;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class FixTrackSeeder extends Seeder
{
    public function run(): void
    {
        // Akun Demo 
        $users = [
            ['name' => 'Admin FixTrack', 'email' => 'admin@fixtrack.test', 'role' => 'admin', 'phone' => '08110000001'],
            ['name' => 'Budi Santoso (Teknisi)', 'email' => 'budi.tech@fixtrack.test', 'role' => 'technician', 'phone' => '08120000001'],
            ['name' => 'Sari Wijaya (Teknisi)', 'email' => 'sari.tech@fixtrack.test', 'role' => 'technician', 'phone' => '08120000002'],
            ['name' => 'Andi Pratama', 'email' => 'andi@fixtrack.test', 'role' => 'customer', 'phone' => '08130000001'],
            ['name' => 'Rina Kusuma', 'email' => 'rina@fixtrack.test', 'role' => 'customer', 'phone' => '08130000002'],
        ];

        foreach ($users as $data) {
            User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password'),
                    'role' => $data['role'],
                    'phone' => $data['phone'],
                    'address' => 'Jl. Contoh No. 10, Bandung',
                ]
            );
        }

        // Kategori Perangkat
        $smartphone = DeviceCategory::updateOrCreate(['slug' => 'smartphone'], ['name' => 'Smartphone', 'description' => 'HP Android dan iPhone']);
        $laptop = DeviceCategory::updateOrCreate(['slug' => 'laptop'], ['name' => 'Laptop', 'description' => 'Notebook, Ultrabook, dan MacBook']);
        $tablet = DeviceCategory::updateOrCreate(['slug' => 'tablet'], ['name' => 'Tablet', 'description' => 'iPad dan Tablet Android']);
        $pc = DeviceCategory::updateOrCreate(['slug' => 'pc-desktop'], ['name' => 'PC Desktop', 'description' => 'Komputer rakitan dan AIO']);

        // Katalog Jasa Servis
        $catalogs = [
            [$smartphone->id, 'Ganti Layar LCD / Touchscreen', 150000, 4, 'Jasa pemasangan layar baru (belum termasuk harga part)'],
            [$smartphone->id, 'Ganti Baterai Smartphone', 75000, 2, 'Penggantian baterai dan kalibrasi daya'],
            [$laptop->id, 'Deep Cleaning & Repaste Thermal', 120000, 3, 'Pembersihan debu fan & ganti pasta prosesor'],
            [$laptop->id, 'Install Ulang OS & Driver', 100000, 2, 'Instalasi Windows/Linux beserta driver standar'],
            [$tablet->id, 'Perbaikan Port Charging', 135000, 4, 'Pembersihan atau penggantian konektor charger'],
            [$pc->id, 'Upgrade SSD/RAM & Optimasi', 100000, 2, 'Pemasangan komponen dan migrasi sistem'],
        ];

        foreach ($catalogs as [$catId, $name, $price, $hours, $desc]) {
            ServiceCatalog::updateOrCreate(
                ['device_category_id' => $catId, 'name' => $name],
                ['base_price' => $price, 'estimated_duration_hours' => $hours, 'description' => $desc]
            );
        }

        // Master Sparepart (1 item dibuat low stock untuk uji alert)
        $parts = [
            ['SKU-LCD-01', 'LCD OLED Universal 6.5"', 12, 450000, 5],
            ['SKU-BAT-01', 'Baterai Li-Ion 5000mAh', 18, 180000, 5],
            ['SKU-PST-01', 'Thermal Paste Pro 4g', 4, 95000, 5],
            ['SKU-SSD-512', 'SSD NVMe M.2 512GB', 9, 650000, 3],
            ['SKU-RAM-8G', 'RAM DDR4 8GB SODIMM', 15, 320000, 4],
        ];

        foreach ($parts as [$sku, $name, $stock, $price, $alert]) {
            SparePart::updateOrCreate(
                ['sku' => $sku],
                ['name' => $name, 'stock' => $stock, 'unit_price' => $price, 'min_stock_alert' => $alert]
            );
        }
    }
}