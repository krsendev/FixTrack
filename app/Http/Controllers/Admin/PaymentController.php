<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProcessPaymentRequest;
use App\Models\Payment;
use App\Models\ServiceOrder;
use App\Services\PaymentService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function __construct(
        private readonly PaymentService $paymentService,
    ) {}

    public function index(): Response
    {
        $readyOrders = ServiceOrder::with([
            'customer:id,name,phone',
            'technician:id,name',
            'deviceCategory:id,name',
            'items',
            'parts',
        ])
            ->where('status', 'ready_for_pickup')
            ->whereDoesntHave('payment', fn ($query) => $query->where('status', 'paid'))
            ->latest()
            ->get()
            ->map(function (ServiceOrder $order) {
                $totals = $this->paymentService->calculateTotals($order);

                return [
                    'id' => $order->id,
                    'ticket_code' => $order->ticket_code,
                    'device_brand' => $order->device_brand,
                    'device_model' => $order->device_model,
                    'customer' => $order->customer,
                    'technician' => $order->technician,
                    'device_category' => $order->deviceCategory,
                    'service_total' => $totals['service_total'],
                    'parts_total' => $totals['parts_total'],
                    'gross_total' => $totals['gross_total'],
                    'updated_at' => $order->updated_at,
                ];
            });

        $payments = Payment::with([
            'processor:id,name',
            'serviceOrder.customer:id,name',
            'serviceOrder.deviceCategory:id,name',
        ])
            ->where('status', 'paid')
            ->orderByDesc('paid_at')
            ->get();

        return Inertia::render('admin/payments/index', [
            'readyOrders' => $readyOrders,
            'payments' => $payments,
        ]);
    }

    public function create(ServiceOrder $serviceOrder): Response|RedirectResponse
    {
        if ($serviceOrder->payment?->isPaid()) {
            return redirect()->route('payments.receipt', $serviceOrder->payment);
        }

        if ($serviceOrder->status !== 'ready_for_pickup') {
            return redirect()
                ->route('admin.service-orders.show', $serviceOrder)
                ->with('error', 'Tiket belum berstatus siap diambil sehingga belum dapat dibayar.');
        }

        $serviceOrder->load([
            'customer:id,name,email,phone,address',
            'technician:id,name',
            'deviceCategory:id,name',
            'items',
            'parts.sparePart:id,sku,name',
        ]);

        return Inertia::render('admin/payments/create', [
            'order' => $serviceOrder,
            'totals' => $this->paymentService->calculateTotals($serviceOrder),
        ]);
    }

    public function store(ProcessPaymentRequest $request, ServiceOrder $serviceOrder): RedirectResponse
    {
        $payment = $this->paymentService->processPayment(
            $serviceOrder,
            $request->user(),
            $request->validated(),
        );

        return redirect()
            ->route('payments.receipt', $payment)
            ->with('success', "Pembayaran {$payment->invoice_number} berhasil diproses.");
    }
}
