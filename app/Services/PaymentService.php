<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\ServiceOrder;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    public function __construct(
        private readonly ServiceOrderService $orderService,
    ) {}

    public function generateInvoiceNumber(): string
    {
        $prefix = 'INV-'.now()->format('Ymd').'-';

        $latest = Payment::where('invoice_number', 'like', $prefix.'%')
            ->orderByDesc('invoice_number')
            ->value('invoice_number');

        $nextNumber = 1;
        if ($latest) {
            $nextNumber = ((int) substr($latest, strlen($prefix))) + 1;
        }

        return $prefix.str_pad((string) $nextNumber, 3, '0', STR_PAD_LEFT);
    }

    /**
     * @return array{service_total: float, parts_total: float, gross_total: float}
     */
    public function calculateTotals(ServiceOrder $order): array
    {
        $serviceTotal = (float) $order->items()->sum('fee');
        $partsTotal = (float) $order->parts()->sum('subtotal');

        // Jika teknisi belum menambahkan rincian item/part tetapi ada estimasi biaya yang disetujui
        if ($serviceTotal <= 0 && $partsTotal <= 0 && $order->estimated_cost !== null) {
            $serviceTotal = (float) $order->estimated_cost;
        }

        return [
            'service_total' => $serviceTotal,
            'parts_total' => $partsTotal,
            'gross_total' => $serviceTotal + $partsTotal,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function processPayment(ServiceOrder $order, User $admin, array $data): Payment
    {
        if (! in_array($order->status, ['ready_for_pickup', 'completed'], true)) {
            throw ValidationException::withMessages([
                'payment' => 'Pembayaran hanya dapat diproses untuk tiket yang berstatus siap diambil.',
            ]);
        }

        if ($order->payment?->isPaid()) {
            throw ValidationException::withMessages([
                'payment' => 'Tiket servis ini sudah lunas dibayar.',
            ]);
        }

        return DB::transaction(function () use ($order, $admin, $data) {
            $totals = $this->calculateTotals($order);
            $discount = max(0, (float) ($data['discount'] ?? 0));

            if ($discount > $totals['gross_total']) {
                throw ValidationException::withMessages([
                    'discount' => 'Diskon tidak boleh melebihi total tagihan.',
                ]);
            }

            $totalAmount = $totals['gross_total'] - $discount;

            $payment = Payment::updateOrCreate(
                ['service_order_id' => $order->id],
                [
                    'invoice_number' => $order->payment?->invoice_number ?: $this->generateInvoiceNumber(),
                    'service_total' => $totals['service_total'],
                    'parts_total' => $totals['parts_total'],
                    'discount' => $discount,
                    'total_amount' => $totalAmount,
                    'payment_method' => $data['payment_method'],
                    'status' => 'paid',
                    'paid_at' => now(),
                    'processed_by' => $admin->id,
                ],
            );

            $order->update([
                'status' => 'completed',
                'completed_at' => now(),
                'warranty_days' => (int) ($data['warranty_days'] ?? $order->warranty_days ?? 30),
            ]);

            $formattedTotal = 'Rp '.number_format($totalAmount, 0, ',', '.');
            $methodLabel = strtoupper((string) $data['payment_method']);
            $this->orderService->addProgressLog(
                $order,
                $admin,
                "Pembayaran lunas ({$payment->invoice_number}) sebesar {$formattedTotal} via {$methodLabel}. Perangkat telah diserahkan.",
            );

            return $payment->fresh(['serviceOrder', 'processor']);
        });
    }
}
