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
            $stats = [
                'active_orders' => ServiceOrder::whereNotIn('status', ['completed', 'cancelled'])->count(),
                'pending_orders' => ServiceOrder::where('status', 'pending')->count(),
                'ready_for_pickup' => ServiceOrder::where('status', 'ready_for_pickup')->count(),
                'paid_revenue' => (float) Payment::where('status', 'paid')->sum('total_amount'),
                'low_stock_parts' => SparePart::whereColumn('stock', '<=', 'min_stock_alert')->count(),
            ];

            $recentOrders = ServiceOrder::with(['customer:id,name', 'technician:id,name', 'deviceCategory:id,name'])
                ->latest()
                ->take(6)
                ->get();
        } elseif ($user->isTechnician()) {
            $baseQuery = ServiceOrder::where('technician_id', $user->id);

            $stats = [
                'diagnosing' => (clone $baseQuery)->where('status', 'diagnosing')->count(),
                'in_progress' => (clone $baseQuery)->where('status', 'in_progress')->count(),
                'ready_for_pickup' => (clone $baseQuery)->where('status', 'ready_for_pickup')->count(),
                'completed' => (clone $baseQuery)->where('status', 'completed')->count(),
            ];

            $recentOrders = (clone $baseQuery)
                ->with(['customer:id,name', 'deviceCategory:id,name'])
                ->latest()
                ->take(6)
                ->get();
        } else {
            $baseQuery = ServiceOrder::where('customer_id', $user->id);

            $stats = [
                'active_orders' => (clone $baseQuery)->whereNotIn('status', ['completed', 'cancelled'])->count(),
                'waiting_approval' => (clone $baseQuery)->where('status', 'waiting_approval')->count(),
                'ready_for_pickup' => (clone $baseQuery)->where('status', 'ready_for_pickup')->count(),
                'completed' => (clone $baseQuery)->where('status', 'completed')->count(),
            ];

            $recentOrders = (clone $baseQuery)
                ->with(['technician:id,name', 'deviceCategory:id,name'])
                ->latest()
                ->take(6)
                ->get();
        }

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentOrders' => $recentOrders,
        ]);
    }
}
