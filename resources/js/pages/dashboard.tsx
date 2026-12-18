import { Head, usePage } from "@inertiajs/react";
import { StatusBadge } from "@/components/status-badge";
import { dashboard } from "@/routes";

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

const formatRupiah = (value: number | string | null): string => {
    if (value === null || value === undefined) return "-";
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(Number(value));
};

export default function Dashboard({ stats, recentOrders }: DashboardProps) {
    const { auth } = usePage().props;
    const role = auth.user.role;

    const cards =
        role === "admin"
            ? [
                  { label: "Servis Aktif", value: stats.active_orders ?? 0 },
                  {
                      label: "Menunggu Pelunasan",
                      value: stats.pending_orders ?? 0,
                  },
                  {
                      label: "Siap Diambil / Bayar",
                      value: stats.ready_for_pickup ?? 0,
                  },
                  {
                      label: "Total Pendapatan",
                      value: formatRupiah(stats.paid_revenue ?? 0),
                  },
                  {
                      label: "Sparepart Stok Menipis",
                      value: stats.low_stock_parts ?? 0,
                  },
              ]
            : role === "technician"
              ? [
                    {
                        label: "Perlu Diagnosa",
                        value: stats.active_orders ?? 0,
                    },
                    {
                        label: "Sedang Dikerjakan",
                        value: stats.in_progress ?? 0,
                    },
                    {
                        label: "Siap Diambil",
                        value: stats.ready_for_pickup ?? 0,
                    },
                    { label: "Selesai Ditangani", value: stats.completed ?? 0 },
                ]
              : [
                    { label: "Servis Aktif", value: stats.active_orders ?? 0 },
                    {
                        label: "Menunggu Persetujuan",
                        value: stats.waiting_approval ?? 0,
                    },
                    {
                        label: "Siap Diambil",
                        value: stats.ready_for_pickup ?? 0,
                    },
                    { label: "Riwayat Selesai", value: stats.completed ?? 0 },
                ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Selamat Datang, {auth.user.name}!
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Role{" "}
                        <span className="font-medium capitalize">
                            {auth.user.role}
                        </span>
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map((card) => (
                        <div
                            key={card.label}
                            className="rounded-xl border border-sidebar-border/70 bg-card p-4 shadow-xs"
                        >
                            <p className="text-xs font-medium text-muted-foreground">
                                {card.label}
                            </p>
                            <p className="mt-2 text-2xl font-bold tracking-tight">
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="rounded-xl border border-sidebar-border/70 bg-card">
                    <div className="border-b border-sidebar-border/70 px-4 py-3">
                        <h2 className="text-sm font-semibold">
                            Tiket Servis Terbaru
                        </h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead className="border-b border-sidebar-border/70 text-xs text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3">Kode Tiket</th>
                                    <th className="px-4 py-3">Perangkat</th>
                                    {role !== "customer" && (
                                        <th className="px-4 py-3">Pelanggan</th>
                                    )}
                                    {role !== "technician" && (
                                        <th className="px-4 py-3">Teknisi</th>
                                    )}
                                    <th className="px-4 py-3">Estimasi</th>
                                    <th className="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-sidebar-border/60">
                                {recentOrders.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-muted-foreground"
                                        >
                                            Belum ada tiket servis.
                                        </td>
                                    </tr>
                                ) : (
                                    recentOrders.map((order) => (
                                        <tr key={order.id}>
                                            <td className="px-4 py-3">
                                                <div className="font-medium">
                                                    {order.device_brand}
                                                    {order.device_model}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {
                                                        order.device_category
                                                            ?.name
                                                    }
                                                </div>
                                            </td>
                                            {role !== "customer" && (
                                                <td className="px-4 py-3">
                                                    {order.customer?.name ??
                                                        "-"}
                                                </td>
                                            )}
                                            {role !== "technician" && (
                                                <td className="px-4 py-3">
                                                    {order.technician?.name ??
                                                        "Belum Ditugaskan"}
                                                </td>
                                            )}
                                            <td className="px-4 py-3">
                                                <StatusBadge
                                                    status={order.status}
                                                />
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
            title: "Dashboard",
            href: dashboard(),
        },
    ],
};
