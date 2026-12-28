<?php

namespace App\Http\Controllers\Technician;

use App\Http\Controllers\Controller;
use App\Http\Requests\Technician\StoreServiceItemRequest;
use App\Http\Requests\Technician\StoreServicePartRequest;
use App\Http\Requests\Technician\SubmitDiagnosisRequest;
use App\Models\ServiceCatalog;
use App\Models\ServiceOrder;
use App\Models\ServiceOrderItem;
use App\Models\ServiceOrderPart;
use App\Models\SparePart;
use App\Services\RepairExecutionService;
use App\Services\ServiceOrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceOrderController extends Controller
{
    public function __construct(
        private readonly ServiceOrderService $orderService,
        private readonly RepairExecutionService $repairService,
    ) {}

    public function index(Request $request): Response
    {
        $status = (string) $request->query('status', 'all');

        $query = ServiceOrder::with([
            'customer:id,name,phone',
            'deviceCategory:id,name',
        ])
            ->where('technician_id', $request->user()->id)
            ->latest();

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        return Inertia::render('technician/service-orders/index', [
            'orders' => $query->get(),
            'filters' => [
                'status' => $status ?: 'all',
            ],
        ]);
    }

    public function show(Request $request, ServiceOrder $serviceOrder): Response
    {
        abort_unless($serviceOrder->technician_id === $request->user()->id, 403);

        $serviceOrder->load([
            'customer:id,name,phone',
            'deviceCategory:id,name',
            'items.serviceCatalog:id,name',
            'parts.sparePart:id,sku,name,stock',
            'logs.user:id,name,role',
            'payment',
        ]);

        $catalogs = ServiceCatalog::where('device_category_id', $serviceOrder->device_category_id)
            ->orderBy('name')
            ->get(['id', 'name', 'base_price']);

        $spareParts = SparePart::orderBy('name')
            ->get(['id', 'sku', 'name', 'stock', 'unit_price', 'min_stock_alert']);

        return Inertia::render('technician/service-orders/show', [
            'order' => $serviceOrder,
            'catalogs' => $catalogs,
            'spareParts' => $spareParts,
        ]);
    }

    public function diagnose(SubmitDiagnosisRequest $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        abort_unless($serviceOrder->technician_id === $request->user()->id, 403);

        $this->orderService->submitDiagnosis($serviceOrder, $request->user(), $request->validated());

        return back()->with('success', 'Diagnosa dan estimasi biaya telah dikirim ke pelanggan.');
    }

    public function storeLog(Request $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        abort_unless($serviceOrder->technician_id === $request->user()->id, 403);

        $validated = $request->validate([
            'note' => ['required', 'string', 'min:3', 'max:1000'],
        ]);

        $this->orderService->addProgressLog($serviceOrder, $request->user(), $validated['note']);

        return back()->with('success', 'Catatan progres berhasil ditambahkan.');
    }

    public function storeItem(StoreServiceItemRequest $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        abort_unless($serviceOrder->technician_id === $request->user()->id, 403);

        $this->repairService->addServiceItem($serviceOrder, $request->user(), $request->validated());

        return back()->with('success', 'Rincian jasa perbaikan berhasil ditambahkan.');
    }

    public function destroyItem(Request $request, ServiceOrder $serviceOrder, ServiceOrderItem $item): RedirectResponse
    {
        abort_unless($serviceOrder->technician_id === $request->user()->id, 403);
        abort_unless($item->service_order_id === $serviceOrder->id, 404);

        $this->repairService->removeServiceItem($serviceOrder, $item, $request->user());

        return back()->with('success', 'Rincian jasa perbaikan berhasil dihapus.');
    }

    public function storePart(StoreServicePartRequest $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        abort_unless($serviceOrder->technician_id === $request->user()->id, 403);

        $validated = $request->validated();
        $this->repairService->addSparePart(
            $serviceOrder,
            $request->user(),
            (int) $validated['spare_part_id'],
            (int) $validated['quantity'],
        );

        return back()->with('success', 'Sparepart dicatat dan stok otomatis dikurangi.');
    }

    public function destroyPart(Request $request, ServiceOrder $serviceOrder, ServiceOrderPart $part): RedirectResponse
    {
        abort_unless($serviceOrder->technician_id === $request->user()->id, 403);
        abort_unless($part->service_order_id === $serviceOrder->id, 404);

        $this->repairService->removeSparePart($serviceOrder, $part, $request->user());

        return back()->with('success', 'Sparepart dibatalkan dan stok dikembalikan.');
    }

    public function markReady(Request $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        abort_unless($serviceOrder->technician_id === $request->user()->id, 403);

        $validated = $request->validate([
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $this->orderService->markReadyForPickup($serviceOrder, $request->user(), $validated['note'] ?? null);

        return back()->with('success', "Tiket {$serviceOrder->ticket_code} ditandai siap diambil & dibayar.");
    }
}
