import { Head, router } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDate, formatRupiah, STATUS_OPTIONS } from '@/lib/format';

type ReportOrder = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    status: string;
    created_at: string;
    customer?: { name: string } | null;
    technician?: { name: string } | null;
    device_category?: { name: string } | null;
    payment?: {
        invoice_number: string;
        service_total: string;
        parts_total: string;
        discount: string;
        total_amount: string;
        status: string;
    } | null;
};

type ReportSummary = {
    total_orders: number;
    completed_orders: number;
    active_orders: number;
    cancelled_orders: number;
    service_revenue: number;
    parts_revenue: number;
    total_discount: number;
    net_revenue: number;
};

export default function AdminReportsIndex({
    orders,
    summary,
    byCategory,
    categories,
    filters,
}: {
    orders: ReportOrder[];
    summary: ReportSummary;
    byCategory: { name: string; count: number; revenue: number }[];
    categories: { id: number; name: string }[];
    filters: { start_date: string; end_date: string; category_id: string; status: string };
}) {
    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);
    const [categoryId, setCategoryId] = useState(filters.category_id);
    const [status, setStatus] = useState(filters.status);

    const queryParams = () => ({
        start_date: startDate,
        end_date: endDate,
        category_id: categoryId,
        status,
    });

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/reports', queryParams(), { preserveState: true, replace: true });
    };

    const exportUrl = `/admin/reports/export?${new URLSearchParams(queryParams()).toString()}`;

    return (
        <>
            <Head title="Laporan Servis & Pendapatan" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Laporan</h1>
                        <p className="text-xs text-muted-foreground tabular-nums">
                            {formatDate(filters.start_date)} — {formatDate(filters.end_date)}
                        </p>
                    </div>
                    <div className="no-print flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <a href={exportUrl}>
                                <Download className="mr-1.5 size-4" />
                                Export CSV
                            </a>
                        </Button>
                        <Button onClick={() => window.print()}>
                            <Printer className="mr-1.5 size-4" />
                            Cetak laporan
                        </Button>
                    </div>
                </div>

                {/* Filter Bar */}
                <form
                    onSubmit={applyFilters}
                    className="no-print grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor="start_date">Dari tanggal</Label>
                        <Input
                            id="start_date"
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="end_date">Sampai tanggal</Label>
                        <Input
                            id="end_date"
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="category_id">Kategori perangkat</Label>
                        <select
                            id="category_id"
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
                        >
                            <option value="all">Semua Kategori</option>
                            {categories.map((c) => (
                                <option key={c.id} value={String(c.id)}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="status">Status tiket</Label>
                        <select
                            id="status"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
                        >
                            {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <Button type="submit">Tampilkan</Button>
                </form>

                {/* KPI Summary */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-border bg-card p-4">
                        <p className="text-xs font-medium text-muted-foreground">Total Tiket</p>
                        <p className="mt-1.5 text-2xl font-semibold tabular-nums">{summary.total_orders}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {summary.completed_orders} selesai · {summary.active_orders} aktif · {summary.cancelled_orders} batal
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4">
                        <p className="text-xs font-medium text-muted-foreground">Pendapatan Jasa</p>
                        <p className="mt-1.5 text-2xl font-semibold tabular-nums">
                            {formatRupiah(summary.service_revenue)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4">
                        <p className="text-xs font-medium text-muted-foreground">Pendapatan Sparepart</p>
                        <p className="mt-1.5 text-2xl font-semibold tabular-nums">
                            {formatRupiah(summary.parts_revenue)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-primary/30 bg-accent/60 p-4">
                        <p className="text-xs font-medium text-primary">Pendapatan Bersih (Lunas)</p>
                        <p className="mt-1.5 text-2xl font-bold tabular-nums text-primary">
                            {formatRupiah(summary.net_revenue)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Total diskon: {formatRupiah(summary.total_discount)}
                        </p>
                    </div>
                </div>

                {/* Rekap Visual Pendapatan & Kategori */}
                {summary.service_revenue + summary.parts_revenue > 0 && (
                    <div className="rounded-xl border border-border bg-card p-4">
                        <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="font-semibold text-foreground">Komposisi Pendapatan</span>
                            <span className="text-muted-foreground">
                                Jasa vs Sparepart
                            </span>
                        </div>
                        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                            <div
                                className="bg-primary"
                                style={{
                                    width: `${(summary.service_revenue / (summary.service_revenue + summary.parts_revenue)) * 100}%`,
                                }}
                            />
                            <div
                                className="bg-sky-400"
                                style={{
                                    width: `${(summary.parts_revenue / (summary.service_revenue + summary.parts_revenue)) * 100}%`,
                                }}
                            />
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-5 text-xs">
                            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                <span className="size-2 rounded-full bg-primary" />
                                Jasa <strong className="tabular-nums text-foreground">{formatRupiah(summary.service_revenue)}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                <span className="size-2 rounded-full bg-sky-400" />
                                Sparepart <strong className="tabular-nums text-foreground">{formatRupiah(summary.parts_revenue)}</strong>
                            </span>
                        </div>
                    </div>
                )}

                {/* Rekap per Kategori */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {byCategory.map((cat) => (
                        <div key={cat.name} className="rounded-xl border border-border bg-card p-4 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="font-medium">{cat.name}</span>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {cat.count} tiket
                                </span>
                            </div>
                            <p className="mt-1 font-semibold tabular-nums text-primary">
                                {formatRupiah(cat.revenue)}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Detail Table */}
                <div className="print-sheet overflow-x-auto rounded-xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Tiket</th>
                                <th className="px-4 py-3 font-medium">Tanggal</th>
                                <th className="px-4 py-3 font-medium">Pelanggan</th>
                                <th className="px-4 py-3 font-medium">Perangkat</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 text-right font-medium">Total Lunas</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                                        Tidak ada transaksi pada periode ini.
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">
                                            {order.ticket_code}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {formatDate(order.created_at)}
                                        </td>
                                        <td className="px-4 py-3">{order.customer?.name ?? '-'}</td>
                                        <td className="px-4 py-3">
                                            {order.device_brand} {order.device_model}
                                            <div className="text-xs text-muted-foreground">
                                                {order.device_category?.name ?? '-'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={order.status} />
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">
                                            {order.payment?.status === 'paid'
                                                ? formatRupiah(order.payment.total_amount)
                                                : '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}

AdminReportsIndex.layout = {
    breadcrumbs: [{ title: 'Laporan Servis', href: '/admin/reports' }],
};
