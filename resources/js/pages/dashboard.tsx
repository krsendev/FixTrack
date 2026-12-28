import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatRupiah, ROLE_LABELS } from '@/lib/format';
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
    recentOrders: RecentOrder[];
};

export default function Dashboard({ stats, recentOrders }: DashboardProps) {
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

    const cards =
        role === 'admin'
            ? [
                  { label: 'Servis Aktif', value: stats.active_orders ?? 0 },
                  { label: 'Menunggu Penugasan', value: stats.pending_orders ?? 0 },
                  { label: 'Siap Diambil / Bayar', value: stats.ready_for_pickup ?? 0 },
                  { label: 'Total Pendapatan', value: formatRupiah(stats.paid_revenue ?? 0) },
                  { label: 'Sparepart Stok Menipis', value: stats.low_stock_parts ?? 0 },
              ]
            : role === 'technician'
              ? [
                    { label: 'Perlu Diagnosa', value: stats.diagnosing ?? 0 },
                    { label: 'Sedang Dikerjakan', value: stats.in_progress ?? 0 },
                    { label: 'Siap Diambil', value: stats.ready_for_pickup ?? 0 },
                    { label: 'Selesai Ditangani', value: stats.completed ?? 0 },
                ]
              : [
                    { label: 'Servis Aktif', value: stats.active_orders ?? 0 },
                    { label: 'Menunggu Persetujuan', value: stats.waiting_approval ?? 0 },
                    { label: 'Siap Diambil', value: stats.ready_for_pickup ?? 0 },
                    { label: 'Riwayat Selesai', value: stats.completed ?? 0 },
                ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Selamat datang, {auth.user.name}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Ringkasan aktivitas sebagai{' '}
                            <span className="font-medium text-foreground">
                                {ROLE_LABELS[role] ?? role}
                            </span>
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {role === 'admin' && (
                            <>
                                <Button asChild variant="outline">
                                    <Link href="/admin/payments">Kasir & Pembayaran</Link>
                                </Button>
                                <Button asChild>
                                    <Link href="/admin/service-orders/create">
                                        <PlusCircle className="mr-1.5 size-4" />
                                        Input Servis Walk-in
                                    </Link>
                                </Button>
                            </>
                        )}
                        {role === 'customer' && (
                            <Button asChild>
                                <Link href="/customer/service-orders/create">
                                    <PlusCircle className="mr-1.5 size-4" />
                                    Ajukan Servis Baru
                                </Link>
                            </Button>
                        )}
                        {role === 'technician' && (
                            <Button asChild>
                                <Link href="/technician/service-orders">Lihat Tugas Servis</Link>
                            </Button>
                        )}
                    </div>
                </div>

                <div
                    className={`grid gap-4 sm:grid-cols-2 ${
                        cards.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
                    }`}
                >
                    {cards.map((card) => (
                        <div
                            key={card.label}
                            className="rounded-xl border border-border bg-card p-4"
                        >
                            <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="rounded-xl border border-border bg-card">
                    <div className="flex items-center justify-between border-b border-border px-4 py-3">
                        <h2 className="text-sm font-semibold">Tiket Servis Terbaru</h2>
                        <Link
                            href={listUrl}
                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                            Lihat semua
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Kode Tiket</th>
                                    <th className="px-4 py-3 font-medium">Perangkat</th>
                                    {role !== 'customer' && <th className="px-4 py-3 font-medium">Pelanggan</th>}
                                    {role !== 'technician' && <th className="px-4 py-3 font-medium">Teknisi</th>}
                                    <th className="px-4 py-3 font-medium">Estimasi</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                                {recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                                            Belum ada data tiket servis.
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
                                                <td className="px-4 py-3">
                                                    {order.technician?.name ?? 'Belum ditugaskan'}
                                                </td>
                                            )}
                                            <td className="px-4 py-3 tabular-nums">
                                                {formatRupiah(order.estimated_cost)}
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
                </div>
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
