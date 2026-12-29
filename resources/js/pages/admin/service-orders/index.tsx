import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '@/components/status-badge';
import { TicketBayCard } from '@/components/ticket-bay-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDateTime, formatRupiah, STATUS_OPTIONS } from '@/lib/format';

type ServiceOrderRow = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    problem_description?: string | null;
    status: string;
    estimated_cost: string | null;
    created_at: string;
    customer?: { id: number; name: string; phone?: string | null } | null;
    technician?: { id: number; name: string } | null;
    device_category?: { id: number; name: string } | null;
    payment?: { id: number; status: string; invoice_number: string; total_amount: string } | null;
};

export default function AdminServiceOrdersIndex({
    orders,
    filters,
}: {
    orders: ServiceOrderRow[];
    filters: { status: string; search: string };
}) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);
    const [viewMode, setViewMode] = useState<'board' | 'table'>('board');

    const applyFilter = (nextStatus: string, nextSearch: string) => {
        router.get(
            '/admin/service-orders',
            {
                status: nextStatus === 'all' ? undefined : nextStatus,
                search: nextSearch.trim() || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilter(status, search);
    };

    return (
        <>
            <Head title="Tiket Servis" />
            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="font-display text-2xl font-bold tracking-tight">Tiket Servis</h1>
                    <div className="flex items-center gap-2.5">
                        <div className="inline-flex rounded-lg border border-border bg-secondary p-0.5 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setViewMode('board')}
                                className={`cursor-pointer rounded-md px-3 py-1.5 ${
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
                                className={`cursor-pointer rounded-md px-3 py-1.5 ${
                                    viewMode === 'table'
                                        ? 'bg-card text-foreground shadow-2xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Tabel
                            </button>
                        </div>
                        <Button asChild size="sm" className="font-semibold">
                            <Link href="/admin/service-orders/create">
                                <Plus className="mr-1 size-4" />
                                Input Servis
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="surface-tactile flex flex-wrap items-center gap-2.5 rounded-xl border border-border bg-card p-2.5">
                    <form onSubmit={handleSearch} className="relative min-w-[220px] flex-1">
                        <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari kode tiket, perangkat, pelanggan..."
                            className="pl-8"
                        />
                    </form>
                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            applyFilter(e.target.value, search);
                        }}
                        className="h-9 rounded-md border border-input bg-card px-3 text-sm"
                    >
                        {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    <Button type="button" variant="outline" size="sm" onClick={() => applyFilter(status, search)}>
                        Filter
                    </Button>
                </div>

                {viewMode === 'board' ? (
                    orders.length === 0 ? (
                        <div className="surface-tactile rounded-xl border border-border bg-card py-12 text-center text-sm text-muted-foreground">
                            Tidak ada tiket servis sesuai filter.
                        </div>
                    ) : (
                        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                            {orders.map((order) => (
                                <TicketBayCard
                                    key={order.id}
                                    order={order}
                                    href={`/admin/service-orders/${order.id}`}
                                />
                            ))}
                        </div>
                    )
                ) : (
                    <div className="surface-tactile overflow-x-auto rounded-xl border border-border bg-card">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Kode Tiket</th>
                                    <th className="px-4 py-3 font-medium">Perangkat</th>
                                    <th className="px-4 py-3 font-medium">Pelanggan</th>
                                    <th className="px-4 py-3 font-medium">Teknisi</th>
                                    <th className="px-4 py-3 font-medium">Biaya</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                                {orders.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                                            Tidak ada tiket servis sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map((order) => (
                                        <tr key={order.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3">
                                                <div className="font-mono text-xs font-semibold text-primary">
                                                    {order.ticket_code}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {formatDateTime(order.created_at)}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="font-semibold">
                                                    {order.device_brand} {order.device_model}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {order.device_category?.name ?? '-'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div>{order.customer?.name ?? '-'}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {order.customer?.phone ?? '-'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {order.technician?.name ?? (
                                                    <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                                                        Belum ada teknisi
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-semibold tabular-nums">
                                                {order.payment?.status === 'paid'
                                                    ? formatRupiah(order.payment.total_amount)
                                                    : formatRupiah(order.estimated_cost)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-2">
                                                    {order.status === 'ready_for_pickup' && (
                                                        <Button asChild size="sm">
                                                            <Link href={`/admin/payments/orders/${order.id}`}>
                                                                Bayar
                                                            </Link>
                                                        </Button>
                                                    )}
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link href={`/admin/service-orders/${order.id}`}>
                                                            Kelola
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}

AdminServiceOrdersIndex.layout = {
    breadcrumbs: [{ title: 'Tiket Servis', href: '/admin/service-orders' }],
};
