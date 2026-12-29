<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Payment;
use App\Models\ServiceOrder;
use App\Models\SparePart;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            $scopeQuery = ServiceOrder::query();
            $stats = [
                'active_orders' => (clone $scopeQuery)->whereNotIn('status', ['completed', 'cancelled'])->count(),
                'pending_orders' => (clone $scopeQuery)->where('status', 'pending')->count(),
                'ready_for_pickup' => (clone $scopeQuery)->where('status', 'ready_for_pickup')->count(),
                'paid_revenue' => (float) Payment::where('status', 'paid')->sum('total_amount'),
                'low_stock_parts' => SparePart::whereColumn('stock', '<=', 'min_stock_alert')->count(),
            ];

            $recentOrders = (clone $scopeQuery)
                ->with(['customer:id,name', 'technician:id,name', 'deviceCategory:id,name'])
                ->latest()
                ->take(6)
                ->get();
        } elseif ($user->isTechnician()) {
            $scopeQuery = ServiceOrder::where('technician_id', $user->id);

            $stats = [
                'diagnosing' => (clone $scopeQuery)->where('status', 'diagnosing')->count(),
                'in_progress' => (clone $scopeQuery)->where('status', 'in_progress')->count(),
                'ready_for_pickup' => (clone $scopeQuery)->where('status', 'ready_for_pickup')->count(),
                'completed' => (clone $scopeQuery)->where('status', 'completed')->count(),
            ];

            $recentOrders = (clone $scopeQuery)
                ->with(['customer:id,name', 'deviceCategory:id,name'])
                ->latest()
                ->take(6)
                ->get();
        } else {
            $scopeQuery = ServiceOrder::where('customer_id', $user->id);

            $stats = [
                'active_orders' => (clone $scopeQuery)->whereNotIn('status', ['completed', 'cancelled'])->count(),
                'waiting_approval' => (clone $scopeQuery)->where('status', 'waiting_approval')->count(),
                'ready_for_pickup' => (clone $scopeQuery)->where('status', 'ready_for_pickup')->count(),
                'completed' => (clone $scopeQuery)->where('status', 'completed')->count(),
            ];

            $recentOrders = (clone $scopeQuery)
                ->with(['technician:id,name', 'deviceCategory:id,name'])
                ->latest()
                ->take(6)
                ->get();
        }

        $statusBreakdown = (clone $scopeQuery)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $statusCounts = [
            'pending' => (int) ($statusBreakdown['pending'] ?? 0),
            'diagnosing' => (int) ($statusBreakdown['diagnosing'] ?? 0),
            'waiting_approval' => (int) ($statusBreakdown['waiting_approval'] ?? 0),
            'in_progress' => (int) ($statusBreakdown['in_progress'] ?? 0),
            'ready_for_pickup' => (int) ($statusBreakdown['ready_for_pickup'] ?? 0),
            'completed' => (int) ($statusBreakdown['completed'] ?? 0),
            'cancelled' => (int) ($statusBreakdown['cancelled'] ?? 0),
        ];

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'statusCounts' => $statusCounts,
            'recentOrders' => $recentOrders,
        ]);
    }
}
