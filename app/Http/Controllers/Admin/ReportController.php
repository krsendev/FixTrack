<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DeviceCategory;
use App\Models\ServiceOrder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $this->extractFilters($request);
        $orders = $this->buildQuery($filters)->get();

        $paidPayments = $orders->pluck('payment')->filter(fn ($p) => $p && $p->status === 'paid');

        $summary = [
            'total_orders' => $orders->count(),
            'completed_orders' => $orders->where('status', 'completed')->count(),
            'active_orders' => $orders->whereNotIn('status', ['completed', 'cancelled'])->count(),
            'cancelled_orders' => $orders->where('status', 'cancelled')->count(),
            'service_revenue' => (float) $paidPayments->sum('service_total'),
            'parts_revenue' => (float) $paidPayments->sum('parts_total'),
            'total_discount' => (float) $paidPayments->sum('discount'),
            'net_revenue' => (float) $paidPayments->sum('total_amount'),
        ];

        $byCategory = DeviceCategory::orderBy('name')->get(['id', 'name'])->map(function (DeviceCategory $cat) use ($orders) {
            $catOrders = $orders->where('device_category_id', $cat->id);
            $revenue = (float) $catOrders->pluck('payment')->filter(fn ($p) => $p && $p->status === 'paid')->sum('total_amount');

            return [
                'name' => $cat->name,
                'count' => $catOrders->count(),
                'revenue' => $revenue,
            ];
        })->values();

        return Inertia::render('admin/reports/index', [
            'orders' => $orders,
            'summary' => $summary,
            'byCategory' => $byCategory,
            'categories' => DeviceCategory::orderBy('name')->get(['id', 'name']),
            'filters' => $filters,
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $filters = $this->extractFilters($request);
        $orders = $this->buildQuery($filters)->get();
        $filename = 'laporan-fixtrack-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($orders) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fputcsv($handle, [
                'Kode Tiket',
                'Tanggal Masuk',
                'Pelanggan',
                'Teknisi',
                'Kategori',
                'Perangkat',
                'Status',
                'No Invoice',
                'Biaya Jasa',
                'Biaya Sparepart',
                'Diskon',
                'Total Bayar',
                'Metode',
            ]);

            foreach ($orders as $order) {
                $payment = $order->payment;
                fputcsv($handle, [
                    $order->ticket_code,
                    $order->created_at?->format('Y-m-d H:i'),
                    $order->customer?->name ?? '-',
                    $order->technician?->name ?? '-',
                    $order->deviceCategory?->name ?? '-',
                    trim("{$order->device_brand} {$order->device_model}"),
                    $order->status,
                    $payment?->invoice_number ?? '-',
                    $payment?->service_total ?? 0,
                    $payment?->parts_total ?? 0,
                    $payment?->discount ?? 0,
                    $payment?->total_amount ?? 0,
                    $payment?->payment_method ?? '-',
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return array{start_date: string, end_date: string, category_id: string, status: string}
     */
    private function extractFilters(Request $request): array
    {
        return [
            'start_date' => (string) $request->query('start_date', now()->startOfMonth()->toDateString()),
            'end_date' => (string) $request->query('end_date', now()->toDateString()),
            'category_id' => (string) $request->query('category_id', 'all'),
            'status' => (string) $request->query('status', 'all'),
        ];
    }

    /**
     * @param  array{start_date: string, end_date: string, category_id: string, status: string}  $filters
     */
    private function buildQuery(array $filters)
    {
        $query = ServiceOrder::with([
            'customer:id,name',
            'technician:id,name',
            'deviceCategory:id,name',
            'payment',
        ])->latest();

        if ($filters['start_date'] !== '') {
            $query->whereDate('created_at', '>=', $filters['start_date']);
        }

        if ($filters['end_date'] !== '') {
            $query->whereDate('created_at', '<=', $filters['end_date']);
        }

        if ($filters['category_id'] !== '' && $filters['category_id'] !== 'all') {
            $query->where('device_category_id', (int) $filters['category_id']);
        }

        if ($filters['status'] !== '' && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        return $query;
    }
}
