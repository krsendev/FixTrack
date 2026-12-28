<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreDeviceCategoryRequest;
use App\Http\Requests\Admin\UpdateDeviceCategoryRequest;
use App\Models\DeviceCategory;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DeviceCategoryController extends Controller
{
    public function index(): Response
    {
        $categories = DeviceCategory::withCount(['serviceCatalogs', 'serviceOrders'])
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/device-categories/index', [
            'categories' => $categories,
        ]);
    }

    public function store(StoreDeviceCategoryRequest $request): RedirectResponse
    {
        DeviceCategory::create($request->validated());

        return back()->with('success', 'Kategori perangkat berhasil ditambahkan.');
    }

    public function update(UpdateDeviceCategoryRequest $request, DeviceCategory $deviceCategory): RedirectResponse
    {
        $deviceCategory->update($request->validated());

        return back()->with('success', 'Kategori perangkat berhasil diperbarui.');
    }

    public function destroy(DeviceCategory $deviceCategory): RedirectResponse
    {
        if ($deviceCategory->serviceOrders()->exists()) {
            return back()->with('error', 'Kategori tidak dapat dihapus karena masih digunakan pada riwayat tiket servis.');
        }

        $deviceCategory->delete();

        return back()->with('success', 'Kategori perangkat berhasil dihapus.');
    }
}
