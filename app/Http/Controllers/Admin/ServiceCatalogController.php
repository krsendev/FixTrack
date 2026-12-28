<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreServiceCatalogRequest;
use App\Http\Requests\Admin\UpdateServiceCatalogRequest;
use App\Models\DeviceCategory;
use App\Models\ServiceCatalog;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ServiceCatalogController extends Controller
{
    public function index(): Response
    {
        $catalogs = ServiceCatalog::with('deviceCategory:id,name')
            ->orderBy('name')
            ->get();

        $categories = DeviceCategory::orderBy('name')->get(['id', 'name']);

        return Inertia::render('admin/service-catalogs/index', [
            'catalogs' => $catalogs,
            'categories' => $categories,
        ]);
    }

    public function store(StoreServiceCatalogRequest $request): RedirectResponse
    {
        ServiceCatalog::create($request->validated());

        return back()->with('success', 'Jasa servis berhasil ditambahkan ke katalog.');
    }

    public function update(UpdateServiceCatalogRequest $request, ServiceCatalog $serviceCatalog): RedirectResponse
    {
        $serviceCatalog->update($request->validated());

        return back()->with('success', 'Katalog jasa servis berhasil diperbarui.');
    }

    public function destroy(ServiceCatalog $serviceCatalog): RedirectResponse
    {
        $serviceCatalog->delete();

        return back()->with('success', 'Jasa servis berhasil dihapus dari katalog.');
    }
}
