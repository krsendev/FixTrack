import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    CheckCircle2,
    Clock,
    PackageCheck,
    Plus,
    Stethoscope,
    Wallet,
    Wrench,
} from 'lucide-react';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import { dashboard } from '@/routes';

type RecentOrder = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    status: string;
    estimated_cost: string | null;
    created_at: string;
    customer?: { id: number; name: string } | null;
    technician?: { id: number; name: string } | null;
    device_category?: { id: number; name: string } | null;
};

type DashboardProps = {
    stats: Record<string, number>;
    statusCounts: Record<string, number>;
    recentOrders: RecentOrder[];
};

const PIPELINE_SEGMENTS = [
    { key: 'pending', label: 'Antrean', barClass: 'bg-slate-400', dotClass: 'bg-slate-400' },
    { key: 'diagnosing', label: 'Diagnosa', barClass: 'bg-sky-500', dotClass: 'bg-sky-500' },
    { key: 'waiting_approval', label: 'Approval', barClass: 'bg-amber-500', dotClass: 'bg-amber-500' },
    { key: 'in_progress', label: 'Perbaikan', barClass: 'bg-blue-600', dotClass: 'bg-blue-600' },
    { key: 'ready_for_pickup', label: 'Siap', barClass: 'bg-emerald-500', dotClass: 'bg-emerald-500' },
    { key: 'completed', label: 'Selesai', barClass: 'bg-green-600', dotClass: 'bg-green-600' },
    { key: 'cancelled', label: 'Batal', barClass: 'bg-rose-400', dotClass: 'bg-rose-400' },
] as const;

export default function Dashboard({ stats, statusCounts, recentOrders }: DashboardProps) {
    const { auth } = usePage().props;
    const role = auth.user.role;

    const orderDetailUrl = (id: number) => {
        if (role === 'admin') return `/admin/service-orders/${id}`;
        if (role === 'technician') return `/technician/service-orders/${id}`;
        return `/customer/service-orders/${id}`;
    };

    const listUrl =
        role === 'admin'
            ? '/admin/service-orders'
            : role === 'technician'
              ? '/technician/service-orders'
              : '/customer/service-orders';

    const totalTickets = Object.values(statusCounts ?? {}).reduce((sum, n) => sum + n, 0);

    const kpis =
        role === 'admin'
            ? [
                  { label: 'Aktif', value: stats.active_orders ?? 0, icon: Wrench, tone: 'text-primary bg-accent' },
                  { label: 'Antrean', value: stats.pending_orders ?? 0, icon: Clock, tone: 'text-slate-600 bg-slate-100' },
                  { label: 'Siap Bayar', value: stats.ready_for_pickup ?? 0, icon: PackageCheck, tone: 'text-emerald-700 bg-emerald-50' },
                  { label: 'Pendapatan', value: formatRupiah(stats.paid_revenue ?? 0), icon: Wallet, tone: 'text-primary bg-accent' },
                  { label: 'Stok Tipis', value: stats.low_stock_parts ?? 0, icon: AlertTriangle, tone: 'text-amber-700 bg-amber-50' },
              ]
            : role === 'technician'
              ? [
                    { label: 'Diagnosa', value: stats.diagnosing ?? 0, icon: Stethoscope, tone: 'text-sky-700 bg-sky-50' },
                    { label: 'Perbaikan', value: stats.in_progress ?? 0, icon: Wrench, tone: 'text-primary bg-accent' },
                    { label: 'Siap', value: stats.ready_for_pickup ?? 0, icon: PackageCheck, tone: 'text-emerald-700 bg-emerald-50' },
                    { label: 'Selesai', value: stats.completed ?? 0, icon: CheckCircle2, tone: 'text-green-700 bg-green-50' },
                ]
              : [
                    { label: 'Aktif', value: stats.active_orders ?? 0, icon: Wrench, tone: 'text-primary bg-accent' },
                    { label: 'Perlu Approval', value: stats.waiting_approval ?? 0, icon: Clock, tone: 'text-amber-700 bg-amber-50' },
                    { label: 'Siap Diambil', value: stats.ready_for_pickup ?? 0, icon: PackageCheck, tone: 'text-emerald-700 bg-emerald-50' },
                    { label: 'Selesai', value: stats.completed ?? 0, icon: CheckCircle2, tone: 'text-green-700 bg-green-50' },
                ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header ringkas */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
                    <div className="flex items-center gap-2">
                        {role === 'admin' && (
                            <>
                                <Button asChild variant="outline" size="sm">
                                    <Link href="/admin/payments">Kasir</Link>
                                </Button>
                                <Button asChild size="sm">
                                    <Link href="/admin/service-orders/create">
                                        <Plus className="mr-1 size-4" />
                                        Walk-in
                                    </Link>
                                </Button>
                            </>
                        )}
                        {role === 'customer' && (
                            <Button asChild size="sm">
                                <Link href="/customer/service-orders/create">
                                    <Plus className="mr-1 size-4" />
                                    Ajukan servis
                                </Link>
                            </Button>
                        )}
                        {role === 'technician' && (
                            <Button asChild size="sm">
                                <Link href="/technician/service-orders">Tugas saya</Link>
                            </Button>
                        )}
                    </div>
                </div>

                {/* KPI Strip dengan ikon visual */}
                <div
                    className={`grid gap-3 sm:grid-cols-2 ${
                        kpis.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
                    }`}
                >
                    {kpis.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.label}
                                className="flex items-center gap-3.5 rounded-xl border border-border bg-card p-4"
                            >
                                <span
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${item.tone}`}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-xl font-semibold tracking-tight tabular-nums">
                                        {item.value}
                                    </p>
                                    <p className="text-xs text-muted-foreground">{item.label}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Visual Pipeline Bar */}
                {totalTickets > 0 && (
                    <section className="rounded-xl border border-border bg-card p-4">
                        <div className="mb-3 flex items-center justify-between text-xs">
                            <span className="font-semibold text-foreground">Status Tiket</span>
                            <span className="tabular-nums text-muted-foreground">{totalTickets} total</span>
                        </div>
                        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                            {PIPELINE_SEGMENTS.map((seg) => {
                                const count = statusCounts[seg.key] ?? 0;
                                if (count === 0) return null;
                                const pct = (count / totalTickets) * 100;
                                return (
                                    <Link
                                        key={seg.key}
                                        href={`${listUrl}?status=${seg.key}`}
                                        title={`${seg.label}: ${count}`}
                                        className={`${seg.barClass} transition-opacity hover:opacity-80`}
                                        style={{ width: `${pct}%` }}
                                    />
                                );
                            })}
                        </div>
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                            {PIPELINE_SEGMENTS.map((seg) => {
                                const count = statusCounts[seg.key] ?? 0;
                                if (count === 0) return null;
                                return (
                                    <Link
                                        key={seg.key}
                                        href={`${listUrl}?status=${seg.key}`}
                                        className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                        <span className={`size-2 rounded-full ${seg.dotClass}`} />
                                        <span>{seg.label}</span>
                                        <span className="font-semibold tabular-nums text-foreground">
                                            {count}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Tabel Terbaru */}
                <section className="rounded-xl border border-border bg-card">
                    <div className="flex items-center justify-between border-b border-border px-4 py-3">
                        <h2 className="text-sm font-semibold">Tiket Terbaru</h2>
                        <Link
                            href={listUrl}
                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                            Semua
                            <ArrowUpRight className="size-3.5" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-2.5 font-medium">Tiket</th>
                                    <th className="px-4 py-2.5 font-medium">Perangkat</th>
                                    {role !== 'customer' && <th className="px-4 py-2.5 font-medium">Pelanggan</th>}
                                    {role !== 'technician' && <th className="px-4 py-2.5 font-medium">Teknisi</th>}
                                    <th className="px-4 py-2.5 font-medium">Biaya</th>
                                    <th className="px-4 py-2.5 font-medium">Status</th>
                                    <th className="px-4 py-2.5 text-right font-medium" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                                {recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                                            Belum ada tiket.
                                        </td>
                                    </tr>
                                ) : (
                                    recentOrders.map((order) => (
                                        <tr key={order.id} className="transition-colors hover:bg-muted/40">
                                            <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">
                                                {order.ticket_code}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="font-medium">
                                                    {order.device_brand} {order.device_model}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {order.device_category?.name ?? '-'}
                                                </div>
                                            </td>
                                            {role !== 'customer' && (
                                                <td className="px-4 py-3">{order.customer?.name ?? '-'}</td>
                                            )}
                                            {role !== 'technician' && (
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {order.technician?.name ?? '—'}
                                                </td>
                                            )}
                                            <td className="px-4 py-3 tabular-nums">
                                                {formatRupiah(order.estimated_cost)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Button asChild variant="ghost" size="sm">
                                                    <Link href={orderDetailUrl(order.id)}>
                                                        Buka
                                                        <ArrowUpRight className="ml-1 size-3.5" />
                                                    </Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
