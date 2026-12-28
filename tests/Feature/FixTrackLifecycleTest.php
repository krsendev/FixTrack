<?php

use App\Models\DeviceCategory;
use App\Models\Payment;
use App\Models\ServiceCatalog;
use App\Models\ServiceOrder;
use App\Models\SparePart;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function createRoleUser(string $role, string $email): User
{
    return User::factory()->create([
        'email' => $email,
        'role' => $role,
    ]);
}

test('role middleware protects admin, technician, and customer areas', function () {
    $admin = createRoleUser('admin', 'admin@test.local');
    $tech = createRoleUser('technician', 'tech@test.local');
    $customer = createRoleUser('customer', 'cust@test.local');

    $this->actingAs($customer)->get('/admin/device-categories')->assertForbidden();
    $this->actingAs($customer)->get('/technician/service-orders')->assertForbidden();
    $this->actingAs($tech)->get('/admin/payments')->assertForbidden();
    $this->actingAs($tech)->get('/customer/service-orders')->assertForbidden();
    $this->actingAs($admin)->get('/admin/device-categories')->assertOk();
    $this->actingAs($tech)->get('/technician/spare-parts')->assertOk();
    $this->actingAs($customer)->get('/customer/service-orders')->assertOk();
});

test('public tracking shows safe ticket details and hides private customer info', function () {
    $customer = User::factory()->create([
        'role' => 'customer',
        'email' => 'secret@customer.test',
        'phone' => '08999999999',
        'address' => 'Rahasia No. 1',
    ]);
    $category = DeviceCategory::create(['name' => 'Laptop', 'slug' => 'laptop']);
    $order = ServiceOrder::create([
        'ticket_code' => 'SRV-TEST-001',
        'customer_id' => $customer->id,
        'device_category_id' => $category->id,
        'device_brand' => 'Lenovo',
        'device_model' => 'IdeaPad',
        'problem_description' => 'Keyboard tidak berfungsi',
        'status' => 'pending',
    ]);

    $this->get('/track?ticket=srv-test-001')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/track')
            ->where('order.ticket_code', $order->ticket_code)
            ->missing('order.customer')
            ->missing('order.email')
            ->missing('order.phone'));

    $this->get('/track?ticket=NOT-EXIST')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('searched', true)
            ->where('order', null));
});

test('admin can manage master data and restock spare parts', function () {
    $admin = createRoleUser('admin', 'admin@test.local');

    $this->actingAs($admin)->post('/admin/device-categories', [
        'name' => 'Konsol Game',
        'slug' => '',
        'description' => 'PlayStation dan Switch',
    ])->assertRedirect();

    $category = DeviceCategory::where('slug', 'konsol-game')->firstOrFail();

    $this->actingAs($admin)->post('/admin/service-catalogs', [
        'device_category_id' => $category->id,
        'name' => 'Ganti Thermal Paste',
        'base_price' => 125000,
        'estimated_duration_hours' => 3,
    ])->assertRedirect();

    $this->actingAs($admin)->post('/admin/spare-parts', [
        'sku' => 'sku-fan-01',
        'name' => 'Cooling Fan',
        'stock' => 2,
        'unit_price' => 150000,
        'min_stock_alert' => 5,
    ])->assertRedirect();

    $part = SparePart::where('sku', 'SKU-FAN-01')->firstOrFail();
    expect($part->isLowStock())->toBeTrue();

    $this->actingAs($admin)->post("/admin/spare-parts/{$part->id}/restock", [
        'quantity' => 8,
    ])->assertRedirect();

    expect($part->fresh()->stock)->toBe(10);
});

test('full end-to-end service lifecycle works atomically', function () {
    $admin = createRoleUser('admin', 'admin@test.local');
    $tech = createRoleUser('technician', 'tech@test.local');
    $customer = createRoleUser('customer', 'cust@test.local');
    $otherCustomer = createRoleUser('customer', 'other@test.local');

    $category = DeviceCategory::create(['name' => 'Smartphone', 'slug' => 'smartphone']);
    $catalog = ServiceCatalog::create([
        'device_category_id' => $category->id,
        'name' => 'Ganti LCD',
        'base_price' => 150000,
        'estimated_duration_hours' => 4,
    ]);
    $part = SparePart::create([
        'sku' => 'SKU-LCD-X',
        'name' => 'LCD OLED X',
        'stock' => 3,
        'unit_price' => 400000,
        'min_stock_alert' => 2,
    ]);

    // 1. Customer submits order
    $this->actingAs($customer)->post('/customer/service-orders', [
        'device_category_id' => $category->id,
        'device_brand' => 'Samsung',
        'device_model' => 'Galaxy S24',
        'problem_description' => 'Layar pecah tidak tampil gambar.',
    ])->assertRedirect();

    $order = ServiceOrder::firstOrFail();
    expect($order->status)->toBe('pending');
    expect($order->ticket_code)->toStartWith('SRV-');

    // 2. Admin assigns technician
    $this->actingAs($admin)->post("/admin/service-orders/{$order->id}/assign", [
        'technician_id' => $tech->id,
    ])->assertRedirect();

    expect($order->fresh()->status)->toBe('diagnosing');
    expect($order->fresh()->technician_id)->toBe($tech->id);

    // 3. Technician submits diagnosis
    $this->actingAs($tech)->post("/technician/service-orders/{$order->id}/diagnose", [
        'diagnosis_notes' => 'Perlu penggantian satu set panel OLED.',
        'estimated_cost' => 550000,
    ])->assertRedirect();

    expect($order->fresh()->status)->toBe('waiting_approval');

    // 4. Customer approves
    $this->actingAs($customer)->post("/customer/service-orders/{$order->id}/approve", [
        'note' => 'Oke lanjutkan.',
    ])->assertRedirect();

    expect($order->fresh()->status)->toBe('in_progress');
    expect($order->fresh()->approval_status)->toBe('approved');

    // 5. Technician adds service item & spare part (insufficient stock rejected)
    $this->actingAs($tech)->post("/technician/service-orders/{$order->id}/items", [
        'service_catalog_id' => $catalog->id,
        'description' => '',
        'fee' => '',
    ])->assertRedirect();

    $this->actingAs($tech)->post("/technician/service-orders/{$order->id}/parts", [
        'spare_part_id' => $part->id,
        'quantity' => 5,
    ])->assertSessionHasErrors('quantity');

    expect($part->fresh()->stock)->toBe(3);

    $this->actingAs($tech)->post("/technician/service-orders/{$order->id}/parts", [
        'spare_part_id' => $part->id,
        'quantity' => 1,
    ])->assertRedirect();

    expect($part->fresh()->stock)->toBe(2);

    // Removing part restores stock
    $usedPart = $order->parts()->firstOrFail();
    $this->actingAs($tech)->delete("/technician/service-orders/{$order->id}/parts/{$usedPart->id}")
        ->assertRedirect();
    expect($part->fresh()->stock)->toBe(3);

    // Re-add part for checkout
    $this->actingAs($tech)->post("/technician/service-orders/{$order->id}/parts", [
        'spare_part_id' => $part->id,
        'quantity' => 1,
    ])->assertRedirect();
    expect($part->fresh()->stock)->toBe(2);

    // 6. Technician marks ready
    $this->actingAs($tech)->post("/technician/service-orders/{$order->id}/ready", [
        'note' => 'Sudah lulus uji sentuh.',
    ])->assertRedirect();

    expect($order->fresh()->status)->toBe('ready_for_pickup');

    // 7. Admin processes payment with Rp 50.000 discount (150k + 400k - 50k = 500k)
    $this->actingAs($admin)->post("/admin/payments/orders/{$order->id}", [
        'payment_method' => 'qris',
        'discount' => 50000,
        'warranty_days' => 60,
    ])->assertRedirect();

    $payment = Payment::where('service_order_id', $order->id)->firstOrFail();
    expect($payment->status)->toBe('paid');
    expect((float) $payment->service_total)->toBe(150000.0);
    expect((float) $payment->parts_total)->toBe(400000.0);
    expect((float) $payment->total_amount)->toBe(500000.0);
    expect($order->fresh()->status)->toBe('completed');
    expect($order->fresh()->warranty_days)->toBe(60);

    // 8. Receipt authorization
    $this->actingAs($admin)->get("/payments/{$payment->id}/receipt")->assertOk();
    $this->actingAs($customer)->get("/payments/{$payment->id}/receipt")->assertOk();
    $this->actingAs($otherCustomer)->get("/payments/{$payment->id}/receipt")->assertForbidden();

    // 9. Report & CSV export
    $this->actingAs($admin)->get('/admin/reports')->assertOk();
    $this->actingAs($admin)->get('/admin/reports/export')
        ->assertOk()
        ->assertHeader('content-type', 'text/csv; charset=UTF-8');

    // 10. Deletion guard prevents deleting category/part with history
    $this->actingAs($admin)->delete("/admin/device-categories/{$category->id}")
        ->assertSessionHas('error');
    $this->actingAs($admin)->delete("/admin/spare-parts/{$part->id}")
        ->assertSessionHas('error');
});

test('customer rejecting diagnosis cancels the service order', function () {
    $customer = createRoleUser('customer', 'cust@test.local');
    $category = DeviceCategory::create(['name' => 'Tablet', 'slug' => 'tablet']);
    $order = ServiceOrder::create([
        'ticket_code' => 'SRV-REJ-001',
        'customer_id' => $customer->id,
        'device_category_id' => $category->id,
        'device_brand' => 'Apple',
        'device_model' => 'iPad Mini',
        'problem_description' => 'Baterai drop.',
        'diagnosis_notes' => 'Baterai perlu ganti.',
        'estimated_cost' => 300000,
        'status' => 'waiting_approval',
    ]);

    $this->actingAs($customer)->post("/customer/service-orders/{$order->id}/reject", [
        'note' => 'Terlalu mahal.',
    ])->assertRedirect();

    expect($order->fresh()->status)->toBe('cancelled');
    expect($order->fresh()->approval_status)->toBe('rejected');
});
