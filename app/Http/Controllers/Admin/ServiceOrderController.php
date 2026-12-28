<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreWalkInOrderRequest;
use App\Models\DeviceCategory;
use App\Models\ServiceOrder;
use App\Models\User;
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
        $search = trim((string) $request->query('search', ''));

        $query = ServiceOrder::with([
            'customer:id,name,phone',
            'technician:id,name',
            'deviceCategory:id,name',
            'payment:id,service_order_id,status,invoice_number,total_amount',
        ])->latest();

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($search !== '') {
            $needle = '%'.strtolower($search).'%';
            $query->where(function ($sub) use ($needle) {
                $sub->whereRaw('LOWER(ticket_code) LIKE ?', [$needle])
                    ->orWhereRaw('LOWER(device_brand) LIKE ?', [$needle])
                    ->orWhereRaw('LOWER(device_model) LIKE ?', [$needle])
                    ->orWhereHas('customer', fn ($c) => $c->whereRaw('LOWER(name) LIKE ?', [$needle]));
            });
        }

        $orders = $query->get();

        return Inertia::render('admin/service-orders/index', [
            'orders' => $orders,
            'filters' => [
                'status' => $status ?: 'all',
                'search' => $search,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/service-orders/create', [
            'customers' => User::where('role', 'customer')->orderBy('name')->get(['id', 'name', 'email', 'phone']),
            'technicians' => User::where('role', 'technician')->orderBy('name')->get(['id', 'name']),
            'categories' => DeviceCategory::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(StoreWalkInOrderRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $customer = User::where('role', 'customer')->findOrFail($data['customer_id']);

        if (! empty($data['technician_id'])) {
            User::where('role', 'technician')->findOrFail($data['technician_id']);
        }

        $order = $this->orderService->createOrder($customer, $data, $request->user());

        return redirect()
            ->route('admin.service-orders.show', $order)
            ->with('success', "Tiket walk-in {$order->ticket_code} berhasil dibuat.");
    }

    public function show(ServiceOrder $serviceOrder): Response
    {
        $serviceOrder->load([
            'customer:id,name,email,phone,address',
            'technician:id,name,email,phone',
            'deviceCategory:id,name',
            'items.serviceCatalog:id,name',
            'parts.sparePart:id,sku,name',
            'logs.user:id,name,role',
            'payment.processor:id,name',
        ]);

        return Inertia::render('admin/service-orders/show', [
            'order' => $serviceOrder,
            'technicians' => User::where('role', 'technician')->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function assign(Request $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        $validated = $request->validate([
            'technician_id' => ['required', 'exists:users,id'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $technician = User::findOrFail($validated['technician_id']);
        $this->orderService->assignTechnician(
            $serviceOrder,
            $technician,
            $request->user(),
            $validated['note'] ?? null,
        );

        return back()->with('success', "Teknisi {$technician->name} berhasil ditugaskan ke {$serviceOrder->ticket_code}.");
    }

    public function cancel(Request $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $this->orderService->cancelOrder($serviceOrder, $request->user(), $validated['reason'] ?? null);

        return back()->with('success', "Tiket {$serviceOrder->ticket_code} berhasil dibatalkan.");
    }
}
