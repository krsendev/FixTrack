<?php

use App\Http\Controllers\Admin\DeviceCategoryController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\ServiceCatalogController;
use App\Http\Controllers\Admin\ServiceOrderController as AdminServiceOrderController;
use App\Http\Controllers\Admin\SparePartController;
use App\Http\Controllers\Admin\TechnicianController;
use App\Http\Controllers\Customer\ServiceOrderController as CustomerServiceOrderController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PublicTrackController;
use App\Http\Controllers\ReceiptController;
use App\Http\Controllers\Technician\ServiceOrderController as TechnicianServiceOrderController;
use App\Http\Controllers\Technician\SparePartController as TechnicianSparePartController;
use Illuminate\Support\Facades\Route;

// Halaman Publik
Route::get('/', [PublicTrackController::class, 'welcome'])->name('home');
Route::get('track', [PublicTrackController::class, 'track'])->name('track');

// Semua Role Terautentikasi
Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('payments/{payment}/receipt', [ReceiptController::class, 'show'])->name('payments.receipt');
});

// Admin / Kasir
Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        // Master Data
        Route::resource('device-categories', DeviceCategoryController::class)->except(['create', 'show', 'edit']);
        Route::resource('service-catalogs', ServiceCatalogController::class)->except(['create', 'show', 'edit']);
        Route::resource('spare-parts', SparePartController::class)->except(['create', 'show', 'edit']);
        Route::post('spare-parts/{spare_part}/restock', [SparePartController::class, 'restock'])->name('spare-parts.restock');
        Route::resource('technicians', TechnicianController::class)->except(['create', 'show', 'edit']);

        // Transaksi Servis & Penugasan
        Route::resource('service-orders', AdminServiceOrderController::class)->only(['index', 'create', 'store', 'show']);
        Route::post('service-orders/{service_order}/assign', [AdminServiceOrderController::class, 'assign'])->name('service-orders.assign');
        Route::post('service-orders/{service_order}/cancel', [AdminServiceOrderController::class, 'cancel'])->name('service-orders.cancel');

        // Kasir & Pembayaran
        Route::get('payments', [PaymentController::class, 'index'])->name('payments.index');
        Route::get('payments/orders/{service_order}', [PaymentController::class, 'create'])->name('payments.create');
        Route::post('payments/orders/{service_order}', [PaymentController::class, 'store'])->name('payments.store');

        // Laporan & Export CSV
        Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
        Route::get('reports/export', [ReportController::class, 'exportCsv'])->name('reports.export');
    });

// Teknisi
Route::middleware(['auth', 'role:technician'])
    ->prefix('technician')
    ->name('technician.')
    ->group(function () {
        Route::get('spare-parts', [TechnicianSparePartController::class, 'index'])->name('spare-parts.index');
        Route::get('service-orders', [TechnicianServiceOrderController::class, 'index'])->name('service-orders.index');
        Route::get('service-orders/{service_order}', [TechnicianServiceOrderController::class, 'show'])->name('service-orders.show');
        Route::post('service-orders/{service_order}/diagnose', [TechnicianServiceOrderController::class, 'diagnose'])->name('service-orders.diagnose');
        Route::post('service-orders/{service_order}/logs', [TechnicianServiceOrderController::class, 'storeLog'])->name('service-orders.logs.store');
        Route::post('service-orders/{service_order}/items', [TechnicianServiceOrderController::class, 'storeItem'])->name('service-orders.items.store');
        Route::delete('service-orders/{service_order}/items/{item}', [TechnicianServiceOrderController::class, 'destroyItem'])->name('service-orders.items.destroy');
        Route::post('service-orders/{service_order}/parts', [TechnicianServiceOrderController::class, 'storePart'])->name('service-orders.parts.store');
        Route::delete('service-orders/{service_order}/parts/{part}', [TechnicianServiceOrderController::class, 'destroyPart'])->name('service-orders.parts.destroy');
        Route::post('service-orders/{service_order}/ready', [TechnicianServiceOrderController::class, 'markReady'])->name('service-orders.ready');
    });

// Pelanggan
Route::middleware(['auth', 'role:customer'])
    ->prefix('customer')
    ->name('customer.')
    ->group(function () {
        Route::resource('service-orders', CustomerServiceOrderController::class)->only(['index', 'create', 'store', 'show']);
        Route::post('service-orders/{service_order}/approve', [CustomerServiceOrderController::class, 'approve'])->name('service-orders.approve');
        Route::post('service-orders/{service_order}/reject', [CustomerServiceOrderController::class, 'reject'])->name('service-orders.reject');
        Route::post('service-orders/{service_order}/cancel', [CustomerServiceOrderController::class, 'cancel'])->name('service-orders.cancel');
    });

require __DIR__.'/settings.php';
