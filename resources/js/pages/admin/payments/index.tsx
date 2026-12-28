import { Head, Link } from '@inertiajs/react';
import { CreditCard, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDateTime, formatRupiah, PAYMENT_METHOD_LABELS } from '@/lib/format';

type ReadyOrder = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    customer?: { id: number; name: string; phone: string | null } | null;
    technician?: { id: number; name: string } | null;
    device_category?: { id: number; name: string } | null;
    service_total: number;
    parts_total: number;
    gross_total: number;
    updated_at: string;
};

type PaidPayment = {
    id: number;
    invoice_number: string;
    service_total: string;
    parts_total: string;
    discount: string;
    total_amount: string;
    payment_method: string;
    paid_at: string | null;
    processor?: { id: number; name: string } | null;
    service_order: {
        id: number;
        ticket_code: string;
        device_brand: string;
        device_model: string;
        customer?: { id: number; name: string } | null;
        device_category?: { id: number; name: string } | null;
    };
};

export default function AdminPaymentsIndex({
    readyOrders,
    payments,
}: {
    readyOrders: ReadyOrder[];
    payments: PaidPayment[];
}) {
    return (
        <>
            <Head title="Kasir & Pembayaran" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Kasir & Pembayaran</h1>
                    <p className="text-sm text-muted-foreground">
                        Proses pembayaran untuk unit yang siap diambil dan cetak nota garansi.
                    </p>
                </div>

                {/* Antrean Siap Bayar */}
                <section className="rounded-xl border border-border bg-card">
                    <div className="border-b border-border px-4 py-3">
                        <h2 className="text-sm font-semibold">Menunggu Pembayaran ({readyOrders.length})</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Kode Tiket</th>
                                    <th className="px-4 py-3 font-medium">Pelanggan</th>
                                    <th className="px-4 py-3 font-medium">Perangkat</th>
                                    <th className="px-4 py-3 font-medium">Jasa</th>
                                    <th className="px-4 py-3 font-medium">Sparepart</th>
                                    <th className="px-4 py-3 font-medium">Total Tagihan</th>
                                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                                {readyOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                                            Tidak ada tiket yang menunggu pembayaran saat ini.
                                        </td>
                                    </tr>
                                ) : (
                                    readyOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">
                                                {order.ticket_code}
                                            </td>
                                            <td className="px-4 py-3">{order.customer?.name ?? '-'}</td>
                                            <td className="px-4 py-3">
                                                {order.device_brand} {order.device_model}
                                            </td>
                                            <td className="px-4 py-3 tabular-nums">
                                                {formatRupiah(order.service_total)}
                                            </td>
                                            <td className="px-4 py-3 tabular-nums">
                                                {formatRupiah(order.parts_total)}
                                            </td>
                                            <td className="px-4 py-3 font-semibold tabular-nums">
                                                {formatRupiah(order.gross_total)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Button asChild size="sm">
                                                    <Link href={`/admin/payments/orders/${order.id}`}>
                                                        <CreditCard className="mr-1.5 size-3.5" />
                                                        Proses bayar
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

                {/* Riwayat Pembayaran Lunas */}
                <section className="rounded-xl border border-border bg-card">
                    <div className="border-b border-border px-4 py-3">
                        <h2 className="text-sm font-semibold">Riwayat Pembayaran Lunas ({payments.length})</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">No. Invoice</th>
                                    <th className="px-4 py-3 font-medium">Kode Tiket</th>
                                    <th className="px-4 py-3 font-medium">Pelanggan</th>
                                    <th className="px-4 py-3 font-medium">Metode</th>
                                    <th className="px-4 py-3 font-medium">Total Dibayar</th>
                                    <th className="px-4 py-3 font-medium">Tanggal Lunas</th>
                                    <th className="px-4 py-3 text-right font-medium">Nota</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                                {payments.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                                            Belum ada riwayat pembayaran lunas.
                                        </td>
                                    </tr>
                                ) : (
                                    payments.map((pay) => (
                                        <tr key={pay.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3 font-mono text-xs font-semibold">
                                                {pay.invoice_number}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-primary">
                                                {pay.service_order.ticket_code}
                                            </td>
                                            <td className="px-4 py-3">{pay.service_order.customer?.name ?? '-'}</td>
                                            <td className="px-4 py-3">
                                                {PAYMENT_METHOD_LABELS[pay.payment_method] ?? pay.payment_method}
                                            </td>
                                            <td className="px-4 py-3 font-semibold tabular-nums">
                                                {formatRupiah(pay.total_amount)}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {formatDateTime(pay.paid_at)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={`/payments/${pay.id}/receipt`}>
                                                        <Printer className="mr-1.5 size-3.5" />
                                                        Cetak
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

AdminPaymentsIndex.layout = {
    breadcrumbs: [{ title: 'Kasir & Pembayaran', href: '/admin/payments' }],
};
