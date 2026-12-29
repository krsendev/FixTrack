<?php

namespace App\Http\Controllers;

use App\Models\DeviceCategory;
use App\Models\ServiceCatalog;
use App\Models\ServiceOrder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicTrackController extends Controller
{
    public function welcome(): Response
    {
        $categories = DeviceCategory::with(['serviceCatalogs' => fn ($query) => $query->orderBy('base_price')])
            ->orderBy('name')
            ->get();

        $sampleTickets = ServiceOrder::latest()
            ->take(3)
            ->pluck('ticket_code')
            ->values();

        $featured = ServiceOrder::with(['technician:id,name', 'deviceCategory:id,name'])
            ->whereIn('status', ['in_progress', 'ready_for_pickup', 'waiting_approval'])
            ->latest()
            ->first()
            ?? ServiceOrder::with(['technician:id,name', 'deviceCategory:id,name'])->latest()->first();

        return Inertia::render('welcome', [
            'categories' => $categories,
            'sampleTicket' => $sampleTickets->first(),
            'sampleTickets' => $sampleTickets,
            'featuredOrder' => $featured ? [
                'ticket_code' => $featured->ticket_code,
                'device_name' => trim("{$featured->device_brand} {$featured->device_model}"),
                'status' => $featured->status,
                'technician_name' => $featured->technician ? preg_replace('/\s*\(.*?\)/', '', $featured->technician->name) : 'B. Santoso',
                'estimated_cost' => $featured->estimated_cost,
                'warranty_days' => $featured->warranty_days,
            ] : null,
            'catalogCount' => ServiceCatalog::count(),
        ]);
    }

    public function track(Request $request): Response
    {
        $ticketCode = strtoupper(trim((string) $request->query('ticket', '')));
        $order = null;

        if ($ticketCode !== '') {
            $found = ServiceOrder::with([
                'deviceCategory:id,name',
                'technician:id,name',
                'logs' => fn ($query) => $query->orderByDesc('created_at')->orderByDesc('id'),
                'payment:id,service_order_id,invoice_number,status,total_amount,paid_at',
            ])
                ->whereRaw('UPPER(ticket_code) = ?', [$ticketCode])
                ->first();

            if ($found) {
                $order = [
                    'ticket_code' => $found->ticket_code,
                    'device_category' => $found->deviceCategory?->name,
                    'device_brand' => $found->device_brand,
                    'device_model' => $found->device_model,
                    'problem_description' => $found->problem_description,
                    'diagnosis_notes' => $found->diagnosis_notes,
                    'estimated_cost' => $found->estimated_cost,
                    'approval_status' => $found->approval_status,
                    'status' => $found->status,
                    'warranty_days' => $found->warranty_days,
                    'estimated_completion_at' => $found->estimated_completion_at,
                    'completed_at' => $found->completed_at,
                    'technician_name' => $found->technician?->name,
                    'created_at' => $found->created_at,
                    'payment' => $found->payment ? [
                        'invoice_number' => $found->payment->invoice_number,
                        'status' => $found->payment->status,
                        'total_amount' => $found->payment->total_amount,
                        'paid_at' => $found->payment->paid_at,
                    ] : null,
                    'logs' => $found->logs->map(fn ($log) => [
                        'id' => $log->id,
                        'status_snapshot' => $log->status_snapshot,
                        'note' => $log->note,
                        'created_at' => $log->created_at,
                    ]),
                ];
            }
        }

        $sampleTickets = ServiceOrder::latest()
            ->take(3)
            ->pluck('ticket_code');

        return Inertia::render('public/track', [
            'ticketQuery' => $ticketCode,
            'order' => $order,
            'searched' => $ticketCode !== '',
            'sampleTickets' => $sampleTickets,
        ]);
    }
}
