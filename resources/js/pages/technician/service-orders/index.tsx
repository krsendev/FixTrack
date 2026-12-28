import { Head, Link, router } from '@inertiajs/react';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatDateTime, formatRupiah, STATUS_OPTIONS } from '@/lib/format';

type TechOrderRow = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    status: string;
    estimated_cost: string | null;
    created_at: string;
    customer?: { id: number; name: string; phone: string | null } | null;
    device_category?: { id: number; name: string } | null;
};

export default function TechnicianServiceOrdersIndex({
    orders,
    filters,
}: {
    orders: TechOrderRow[];
    filters: { status: string };
}) {
    const changeStatus = (value: string) => {
        router.get(
            '/technician/service-orders',
            { status: value === 'all' ? undefined : value },
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Tugas Servis" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Tugas Servis Saya</h1>
                        <p className="text-sm text-muted-foreground">
                            Daftar perangkat yang ditugaskan kepada Anda untuk diagnosa dan perbaikan.
                        </p>
                    </div>
                    <select
                        value={filters.status}
                        onChange={(e) => changeStatus(e.target.value)}
                        className="h-9 rounded-md border border-input bg-card px-3 text-sm"
                    >
                        {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Kode Tiket</th>
                                <th className="px-4 py-3 font-medium">Perangkat</th>
                                <th className="px-4 py-3 font-medium">Pelanggan</th>
                                <th className="px-4 py-3 font-medium">Estimasi</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                                        Belum ada tugas servis yang ditugaskan untuk filter ini.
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
                                            <div className="font-medium">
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
                                        <td className="px-4 py-3 tabular-nums">
                                            {formatRupiah(order.estimated_cost)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={order.status} />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button asChild size="sm" variant={order.status === 'diagnosing' || order.status === 'in_progress' ? 'default' : 'outline'}>
                                                <Link href={`/technician/service-orders/${order.id}`}>
                                                    Buka workbench
                                                </Link>
                                            </Button>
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

TechnicianServiceOrdersIndex.layout = {
    breadcrumbs: [{ title: 'Tugas Servis', href: '/technician/service-orders' }],
};
