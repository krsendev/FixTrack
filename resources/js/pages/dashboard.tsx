import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    CheckCircle2,
    Clock,
    CreditCard,
    Inbox,
    Package,
    Plus,
    Stethoscope,
    Wallet,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '@/components/status-badge';
import { TicketBayCard, type BayOrderItem } from '@/components/ticket-bay-card';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import { dashboard } from '@/routes';

type DashboardProps = {
    stats: Record<string, number>;
    statusCounts: Record<string, number>;
    recentOrders: BayOrderItem[];
};

const PIPELINE_SEGMENTS = [
    { key: 'pending', label: 'Menunggu', barClass: 'bg-stone-400 dark:bg-zinc-500', dotClass: 'bg-stone-400 dark:bg-zinc-500' },
    { key: 'diagnosing', label: 'Pengecekan', barClass: 'bg-sky-500', dotClass: 'bg-sky-500' },
    { key: 'waiting_approval', label: 'Perlu Konfirmasi', barClass: 'bg-amber-500', dotClass: 'bg-amber-500' },
    { key: 'in_progress', label: 'Diperbaiki', barClass: 'bg-primary', dotClass: 'bg-primary' },
    { key: 'ready_for_pickup', label: 'Siap Diambil', barClass: 'bg-emerald-500', dotClass: 'bg-emerald-500' },
    { key: 'completed', label: 'Selesai', barClass: 'bg-emerald-700 dark:bg-emerald-600', dotClass: 'bg-emerald-700 dark:bg-emerald-600' },
] as const;

export default function Dashboard({ stats, statusCounts, recentOrders }: DashboardProps) {
    const { auth } = usePage().props;
    const role = auth.user.role;
    const [viewMode, setViewMode] = useState<'board' | 'table'>('board');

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

    const pipelineTotal = PIPELINE_SEGMENTS.reduce(
        (sum, seg) => sum + (statusCounts?.[seg.key] ?? 0),
        0,
    );

    const kpis =
        role === 'admin'
            ? [
                  {
                      label: 'Servis Aktif',
                      value: stats.active_orders ?? 0,
                      icon: Wrench,
                      chip: 'border-primary/25 bg-accent text-primary',
                      bar: 'bg-primary',
                  },
                  {
                      label: 'Menunggu Dicek',
                      value: stats.pending_orders ?? 0,
                      icon: Inbox,
                      chip: 'border-border bg-muted text-muted-foreground',
                      bar: 'bg-stone-400 dark:bg-zinc-500',
                  },
                  {
                      label: 'Siap Diambil',
                      value: stats.ready_for_pickup ?? 0,
                      icon: CreditCard,
                      chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-400',
                      bar: (stats.ready_for_pickup ?? 0) > 0 ? 'bg-emerald-500' : 'bg-border',
                  },
                  {
                      label: 'Total Pendapatan',
                      value: formatRupiah(stats.paid_revenue ?? 0),
                      icon: Wallet,
                      chip: 'border-border bg-muted text-muted-foreground',
                      bar: 'bg-stone-400 dark:bg-zinc-500',
                  },
                  {
                      label: 'Stok Menipis',
                      value: stats.low_stock_parts ?? 0,
                      icon: Package,
                      chip:
                          (stats.low_stock_parts ?? 0) > 0
                              ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-400'
                              : 'border-border bg-muted text-muted-foreground',
                      bar: (stats.low_stock_parts ?? 0) > 0 ? 'bg-amber-500' : 'bg-border',
                  },
              ]
            : role === 'technician'
              ? [
                    {
                        label: 'Perlu Dicek',
                        value: stats.diagnosing ?? 0,
                        icon: Stethoscope,
                        chip: 'border-border bg-muted text-muted-foreground',
                        bar: 'bg-sky-500',
                    },
                    {
                        label: 'Sedang Diperbaiki',
                        value: stats.in_progress ?? 0,
                        icon: Wrench,
                        chip: 'border-primary/25 bg-accent text-primary',
                        bar: 'bg-primary',
                    },
                    {
                        label: 'Siap Diambil',
                        value: stats.ready_for_pickup ?? 0,
                        icon: CheckCircle2,
                        chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-400',
                        bar: 'bg-emerald-500',
                    },
                    {
                        label: 'Selesai',
                        value: stats.completed ?? 0,
                        icon: Clock,
                        chip: 'border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-400',
                        bar: 'bg-emerald-600',
                    },
                ]
              : [
                    {
                        label: 'Servis Aktif',
                        value: stats.active_orders ?? 0,
                        icon: Wrench,
                        chip: 'border-primary/25 bg-accent text-primary',
                        bar: 'bg-primary',
                    },
                    {
                        label: 'Perlu Konfirmasi',
                        value: stats.waiting_approval ?? 0,
                        icon: AlertTriangle,
                        chip: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-400',
                        bar: (stats.waiting_approval ?? 0) > 0 ? 'bg-amber-500' : 'bg-border',
                    },
                    {
                        label: 'Siap Diambil',
                        value: stats.ready_for_pickup ?? 0,
                        icon: CheckCircle2,
                        chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-400',
                        bar: (stats.ready_for_pickup ?? 0) > 0 ? 'bg-emerald-500' : 'bg-border',
                    },
                    {
                        label: 'Selesai',
                        value: stats.completed ?? 0,
                        icon: Clock,
                        chip: 'border-border bg-muted text-muted-foreground',
                        bar: 'bg-stone-400 dark:bg-zinc-500',
                    },
                ];

    const bayColumns = [
        {
            title: 'Baru & Pengecekan',
            items: recentOrders.filter((o) => ['pending', 'diagnosing'].includes(o.status)),
        },
        {
            title: 'Konfirmasi & Perbaikan',
            items: recentOrders.filter((o) => ['waiting_approval', 'in_progress'].includes(o.status)),
        },
        {
            title: 'Siap Diambil & Selesai',
            items: recentOrders.filter((o) => ['ready_for_pickup', 'completed'].includes(o.status)),
        },
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="font-display text-2xl font-bold tracking-tight">Dashboard</h1>

                    <div className="flex items-center gap-2.5">
                        {/* Segmented Kartu | Tabel Switcher */}
                        <div className="inline-flex rounded-lg border border-border bg-secondary p-0.5 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setViewMode('board')}
                                className={`cursor-pointer rounded-md px-3 py-1.5 transition-all ${
                                    viewMode === 'board'
                                        ? 'bg-card text-foreground shadow-2xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Kartu
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('table')}
                                className={`cursor-pointer rounded-md px-3 py-1.5 transition-all ${
                                    viewMode === 'table'
                                        ? 'bg-card text-foreground shadow-2xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Tabel
                            </button>
                        </div>

                        {role === 'admin' && (
                            <Button asChild size="sm" className="font-semibold">
                                <Link href="/admin/service-orders/create">
                                    <Plus className="mr-1 size-4" />
                                    Input Servis
                                </Link>
                            </Button>
                        )}
                        {role === 'customer' && (
                            <Button asChild size="sm" className="font-semibold">
                                <Link href="/customer/service-orders/create">
                                    <Plus className="mr-1 size-4" />
                                    Ajukan Servis
                                </Link>
                            </Button>
                        )}
                        {role === 'technician' && (
                            <Button asChild size="sm" className="font-semibold">
                                <Link href="/technician/service-orders">Semua Tugas</Link>
                            </Button>
                        )}
                    </div>
                </div>

                {/* KPI Summary Row */}
                <div
                    className={`grid gap-3.5 sm:grid-cols-2 ${
                        kpis.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
                    }`}
                >
                    {kpis.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.label}
                                className="surface-tactile relative overflow-hidden rounded-xl border border-border bg-card p-4 pb-5"
                            >
                                <span
                                    className={`inline-flex size-8 items-center justify-center rounded-lg border ${item.chip}`}
                                >
                                    <Icon className="size-4" />
                                </span>
                                <p className="mt-3 text-xs font-medium text-muted-foreground">
                                    {item.label}
                                </p>
                                <p className="font-display mt-0.5 truncate text-2xl font-bold tracking-tight tabular-nums">
                                    {item.value}
                                </p>
                                <span
                                    aria-hidden
                                    className={`absolute right-0 bottom-0 left-0 h-1 ${item.bar}`}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* Service Status Summary Bar */}
                {pipelineTotal > 0 && (
                    <section className="surface-tactile rounded-xl border border-border bg-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="font-display text-sm font-bold">
                                Ringkasan Status Servis
                            </h2>
                            <Link
                                href={listUrl}
                                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                            >
                                Lihat semua
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        </div>

                        <div className="flex h-3.5 w-full gap-0.5 overflow-hidden rounded-lg bg-muted">
                            {PIPELINE_SEGMENTS.map((seg) => {
                                const count = statusCounts[seg.key] ?? 0;
                                if (count === 0) return null;
                                const pct = (count / pipelineTotal) * 100;
                                return (
                                    <Link
                                        key={seg.key}
                                        href={`${listUrl}?status=${seg.key}`}
                                        title={`${seg.label}: ${count}`}
                                        className={`${seg.barClass} transition-opacity hover:opacity-85`}
                                        style={{ width: `${pct}%` }}
                                    />
                                );
                            })}
                        </div>

                        <div className="mt-3.5 flex flex-wrap gap-2">
                            {PIPELINE_SEGMENTS.map((seg) => {
                                const count = statusCounts[seg.key] ?? 0;
                                return (
                                    <Link
                                        key={seg.key}
                                        href={`${listUrl}?status=${seg.key}`}
                                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/70 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary"
                                    >
                                        <span className={`size-2.5 rounded-xs ${seg.dotClass}`} />
                                        <span>{seg.label}</span>
                                        <span className="text-muted-foreground tabular-nums">
                                            ({count})
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Card Board View vs Table View */}
                {viewMode === 'board' ? (
                    <div className="grid gap-4 lg:grid-cols-3">
                        {bayColumns.map((col) => (
                            <section
                                key={col.title}
                                className="surface-tactile flex flex-col rounded-2xl border border-border bg-card/85"
                            >
                                <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
                                    <h2 className="font-display text-sm font-bold">
                                        {col.title}{' '}
                                        <span className="font-sans text-xs font-normal text-muted-foreground tabular-nums">
                                            ({col.items.length})
                                        </span>
                                    </h2>
                                </div>
                                <div className="flex flex-1 flex-col gap-3 p-3.5">
                                    {col.items.length === 0 ? (
                                        <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border py-10 text-xs text-muted-foreground">
                                            Belum ada servis di tahap ini
                                        </div>
                                    ) : (
                                        col.items.map((order) => (
                                            <TicketBayCard
                                                key={order.id}
                                                order={order}
                                                href={orderDetailUrl(order.id)}
                                                showCustomer={role === 'technician'}
                                            />
                                        ))
                                    )}
                                </div>
                            </section>
                        ))}
                    </div>
                ) : (
                    <section className="surface-tactile overflow-hidden rounded-xl border border-border bg-card">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Nomor Servis</th>
                                        <th className="px-4 py-3 font-medium">Perangkat</th>
                                        {role !== 'customer' && (
                                            <th className="px-4 py-3 font-medium">Pelanggan</th>
                                        )}
                                        {role !== 'technician' && (
                                            <th className="px-4 py-3 font-medium">Teknisi</th>
                                        )}
                                        <th className="px-4 py-3 font-medium">Biaya</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/70">
                                    {recentOrders.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-4 py-10 text-center text-muted-foreground"
                                            >
                                                Belum ada data servis.
                                            </td>
                                        </tr>
                                    ) : (
                                        recentOrders.map((order) => (
                                            <tr key={order.id} className="hover:bg-muted/40">
                                                <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">
                                                    {order.ticket_code}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="font-semibold">
                                                        {order.device_brand} {order.device_model}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {order.device_category?.name ?? '-'}
                                                    </div>
                                                </td>
                                                {role !== 'customer' && (
                                                    <td className="px-4 py-3">
                                                        {order.customer?.name ?? '-'}
                                                    </td>
                                                )}
                                                {role !== 'technician' && (
                                                    <td className="px-4 py-3 text-muted-foreground">
                                                        {order.technician?.name ?? 'Belum ada'}
                                                    </td>
                                                )}
                                                <td className="px-4 py-3 text-xs font-semibold tabular-nums">
                                                    {formatRupiah(
                                                        order.payment?.status === 'paid'
                                                            ? order.payment.total_amount
                                                            : order.estimated_cost,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge status={order.status} />
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link href={orderDetailUrl(order.id)}>Detail</Link>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}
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
