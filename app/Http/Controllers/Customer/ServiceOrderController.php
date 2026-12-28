<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreServiceOrderRequest;
use App\Models\DeviceCategory;
use App\Models\ServiceOrder;
use App\Services\ServiceOrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceOrderController extends Controller
{
    public function __construct(
        private readonly ServiceOrderService $orderService,
    ) {}

    public function index(Request $request): Response
    {
        $status = (string) $request->query('status', 'all');

        $query = ServiceOrder::with([
            'deviceCategory:id,name',
            'technician:id,name',
            'payment:id,service_order_id,status,invoice_number,total_amount',
        ])
            ->where('customer_id', $request->user()->id)
            ->latest();

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        return Inertia::render('customer/service-orders/index', [
            'orders' => $query->get(),
            'filters' => [
                'status' => $status ?: 'all',
            ],
        ]);
    }

    public function create(): Response
    {
        $categories = DeviceCategory::with(['serviceCatalogs' => fn ($query) => $query->orderBy('base_price')])
            ->orderBy('name')
            ->get();

        return Inertia::render('customer/service-orders/create', [
            'categories' => $categories,
        ]);
    }

    public function store(StoreServiceOrderRequest $request): RedirectResponse
    {
        $order = $this->orderService->createOrder(
            $request->user(),
            $request->validated(),
            $request->user(),
        );

        return redirect()
            ->route('customer.service-orders.show', $order)
            ->with('success', "Pengajuan servis berhasil dibuat dengan kode tiket {$order->ticket_code}.");
    }

    public function show(Request $request, ServiceOrder $serviceOrder): Response
    {
        abort_unless($serviceOrder->customer_id === $request->user()->id, 403);

        $serviceOrder->load([
            'deviceCategory:id,name',
            'technician:id,name',
            'items',
            'parts.sparePart:id,sku,name',
            'logs.user:id,name,role',
            'payment',
        ]);

        return Inertia::render('customer/service-orders/show', [
            'order' => $serviceOrder,
        ]);
    }

    public function approve(Request $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        abort_unless($serviceOrder->customer_id === $request->user()->id, 403);

        $validated = $request->validate([
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $this->orderService->respondApproval($serviceOrder, $request->user(), true, $validated['note'] ?? null);

        return back()->with('success', 'Estimasi biaya disetujui. Teknisi akan segera memulai perbaikan.');
    }

    public function reject(Request $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        abort_unless($serviceOrder->customer_id === $request->user()->id, 403);

        $validated = $request->validate([
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $this->orderService->respondApproval($serviceOrder, $request->user(), false, $validated['note'] ?? null);

        return back()->with('success', 'Estimasi biaya ditolak dan tiket servis telah dibatalkan.');
    }

    public function cancel(Request $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        abort_unless($serviceOrder->customer_id === $request->user()->id, 403);

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $this->orderService->cancelOrder($serviceOrder, $request->user(), $validated['reason'] ?? null);

        return back()->with('success', "Tiket {$serviceOrder->ticket_code} berhasil dibatalkan.");
    }
}
