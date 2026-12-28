<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReceiptController extends Controller
{
    public function show(Request $request, Payment $payment): Response
    {
        $user = $request->user();
        $payment->load([
            'processor:id,name',
            'serviceOrder.customer:id,name,email,phone,address',
            'serviceOrder.technician:id,name',
            'serviceOrder.deviceCategory:id,name',
            'serviceOrder.items',
            'serviceOrder.parts.sparePart:id,sku,name',
        ]);

        $order = $payment->serviceOrder;
        abort_unless(
            $user->isAdmin() || $order->customer_id === $user->id,
            403,
            'Anda tidak memiliki akses untuk melihat nota ini.',
        );

        return Inertia::render('payments/receipt', [
            'payment' => $payment,
        ]);
    }
}
