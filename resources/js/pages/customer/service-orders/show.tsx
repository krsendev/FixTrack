import { Head, Link, useForm } from '@inertiajs/react';
import { CheckCircle2, ExternalLink, Printer, XCircle } from 'lucide-react';
import { OrderProgressStepper } from '@/components/order-progress-stepper';
import { ServiceTimeline, type TimelineLog } from '@/components/service-timeline';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { APPROVAL_LABELS, formatDateTime, formatRupiah } from '@/lib/format';

type CustomerOrderDetail = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    serial_number: string | null;
    problem_description: string;
    diagnosis_notes: string | null;
    estimated_cost: string | null;
    approval_status: string;
    status: string;
    warranty_days: number;
    estimated_completion_at: string | null;
    completed_at: string | null;
    created_at: string;
    device_category: { id: number; name: string };
    technician: { id: number; name: string } | null;
    items: { id: number; description: string; fee: string }[];
    parts: { id: number; quantity: number; unit_price: string; subtotal: string; spare_part: { sku: string; name: string } }[];
    logs: TimelineLog[];
    payment: { id: number; invoice_number: string; total_amount: string; status: string; paid_at: string | null } | null;
};

export default function CustomerServiceOrderShow({ order }: { order: CustomerOrderDetail }) {
    const decisionForm = useForm({ note: '' });
    const cancelForm = useForm({ reason: '' });

    const itemsTotal = order.items.reduce((s, i) => s + Number(i.fee), 0);
    const partsTotal = order.parts.reduce((s, p) => s + Number(p.subtotal), 0);
    const grandTotal = itemsTotal + partsTotal;

    const handleApprove = () => {
        if (!confirm('Setujui estimasi biaya dan lanjutkan perbaikan?')) return;
        decisionForm.post(`/customer/service-orders/${order.id}/approve`);
    };

    const handleReject = () => {
        if (!confirm('Tolak estimasi biaya dan batalkan tiket servis ini?')) return;
        decisionForm.post(`/customer/service-orders/${order.id}/reject`);
    };

    const handleCancel = (e: React.FormEvent) => {
        e.preventDefault();
        if (!confirm(`Batalkan tiket ${order.ticket_code}?`)) return;
        cancelForm.post(`/customer/service-orders/${order.id}/cancel`);
    };

    return (
        <>
            <Head title={`Tiket ${order.ticket_code}`} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="surface-tactile overflow-hidden rounded-2xl border border-border bg-card">
                    <div className="flex flex-wrap items-start justify-between gap-4 px-6 py-5">
                        <div>
                            <p className="font-mono text-xs font-semibold text-primary">{order.ticket_code}</p>
                            <h1 className="font-display mt-0.5 text-2xl font-bold tracking-tight">
                                {order.device_brand} {order.device_model}
                            </h1>
                            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                                {order.device_category.name} · {formatDateTime(order.created_at)}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={order.status} />
                            <Button asChild variant="outline" size="sm">
                                <Link href={`/track?ticket=${encodeURIComponent(order.ticket_code)}`}>
                                    <ExternalLink className="mr-1.5 size-3.5" />
                                    Tracking Publik
                                </Link>
                            </Button>
                            {order.payment?.status === 'paid' && (
                                <Button asChild size="sm">
                                    <Link href={`/payments/${order.payment.id}/receipt`}>
                                        <Printer className="mr-1.5 size-3.5" />
                                        Cetak Nota
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className="relative flex items-center">
                        <span className="-ml-2.5 size-5 shrink-0 rounded-full border border-border bg-background" />
                        <div className="w-full border-t border-dashed border-border" />
                        <span className="-mr-2.5 size-5 shrink-0 rounded-full border border-border bg-background" />
                    </div>

                    <div className="px-6 py-5">
                        <OrderProgressStepper status={order.status} />
                    </div>
                </section>

                {order.status === 'waiting_approval' && (
                    <section className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 dark:border-amber-700 dark:bg-amber-950/30">
                        <h2 className="text-base font-semibold text-amber-900 dark:text-amber-200">
                            Persetujuan Estimasi Biaya Diperlukan
                        </h2>
                        <p className="mt-1 text-sm text-amber-900/90 dark:text-amber-100">
                            Hasil diagnosa: <strong>{order.diagnosis_notes}</strong>
                        </p>
                        <p className="mt-2 text-lg font-bold tabular-nums text-amber-950 dark:text-amber-100">
                            Estimasi biaya: {formatRupiah(order.estimated_cost)}
                        </p>
                        <div className="mt-4 max-w-md space-y-3">
                            <Input
                                value={decisionForm.data.note}
                                onChange={(e) => decisionForm.setData('note', e.target.value)}
                                placeholder="Catatan tambahan untuk teknisi (opsional)"
                                className="bg-card"
                            />
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    disabled={decisionForm.processing}
                                    onClick={handleApprove}
                                >
                                    <CheckCircle2 className="mr-1.5 size-4" />
                                    Setujui & lanjut perbaikan
                                </Button>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={decisionForm.processing}
                                    onClick={handleReject}
                                >
                                    <XCircle className="mr-1.5 size-4" />
                                    Tolak & batalkan
                                </Button>
                            </div>
                        </div>
                    </section>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
                            <h2 className="text-base font-semibold">Ringkasan Perbaikan</h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="rounded-xl bg-muted/60 p-4">
                                    <p className="text-xs font-medium text-muted-foreground">Keluhan Anda</p>
                                    <p className="mt-1 text-sm leading-relaxed">{order.problem_description}</p>
                                </div>
                                <div className="rounded-xl bg-muted/60 p-4">
                                    <p className="text-xs font-medium text-muted-foreground">Hasil Diagnosa</p>
                                    <p className="mt-1 text-sm leading-relaxed">
                                        {order.diagnosis_notes ?? 'Menunggu pemeriksaan teknisi.'}
                                    </p>
                                </div>
                            </div>
                            <div className="grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
                                <div>
                                    <p className="text-xs text-muted-foreground">Teknisi</p>
                                    <p className="font-medium">{order.technician?.name ?? 'Belum ditugaskan'}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Status Persetujuan</p>
                                    <p className="font-medium">
                                        {APPROVAL_LABELS[order.approval_status] ?? order.approval_status}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Garansi</p>
                                    <p className="font-medium">{order.warranty_days} hari</p>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-border bg-card p-5">
                            <h2 className="mb-4 text-base font-semibold">Rincian Biaya</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border text-xs text-muted-foreground">
                                        <tr>
                                            <th className="py-2 pr-4 font-medium">Item</th>
                                            <th className="py-2 pr-4 font-medium">Jenis</th>
                                            <th className="py-2 pr-4 font-medium">Qty</th>
                                            <th className="py-2 text-right font-medium">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/70">
                                        {order.items.length === 0 && order.parts.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="py-6 text-center text-muted-foreground">
                                                    Rincian biaya akhir akan muncul saat pengerjaan berjalan.
                                                </td>
                                            </tr>
                                        ) : (
                                            <>
                                                {order.items.map((item) => (
                                                    <tr key={`i-${item.id}`}>
                                                        <td className="py-2.5 pr-4">{item.description}</td>
                                                        <td className="py-2.5 pr-4 text-xs text-muted-foreground">Jasa</td>
                                                        <td className="py-2.5 pr-4 tabular-nums">1</td>
                                                        <td className="py-2.5 text-right tabular-nums">
                                                            {formatRupiah(item.fee)}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {order.parts.map((part) => (
                                                    <tr key={`p-${part.id}`}>
                                                        <td className="py-2.5 pr-4">{part.spare_part.name}</td>
                                                        <td className="py-2.5 pr-4 text-xs text-muted-foreground">Sparepart</td>
                                                        <td className="py-2.5 pr-4 tabular-nums">{part.quantity}</td>
                                                        <td className="py-2.5 text-right tabular-nums">
                                                            {formatRupiah(part.subtotal)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </>
                                        )}
                                    </tbody>
                                    <tfoot>
                                        <tr className="border-t border-border font-semibold">
                                            <td colSpan={3} className="py-3">
                                                {order.payment?.status === 'paid' ? 'Total Dibayar' : 'Estimasi / Total'}
                                            </td>
                                            <td className="py-3 text-right tabular-nums text-primary">
                                                {order.payment?.status === 'paid'
                                                    ? formatRupiah(order.payment.total_amount)
                                                    : formatRupiah(grandTotal > 0 ? grandTotal : order.estimated_cost)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-border bg-card p-5">
                            <h2 className="mb-5 text-base font-semibold">Riwayat Progres Servis</h2>
                            <ServiceTimeline logs={order.logs} />
                        </section>
                    </div>

                    <div className="space-y-6">
                        {order.payment?.status === 'paid' && (
                            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                                <h2 className="font-semibold text-emerald-900 dark:text-emerald-200">
                                    Pembayaran Lunas
                                </h2>
                                <p className="mt-1 font-mono text-xs text-emerald-800 dark:text-emerald-300">
                                    {order.payment.invoice_number}
                                </p>
                                <p className="mt-2 text-lg font-bold tabular-nums text-emerald-950 dark:text-emerald-100">
                                    {formatRupiah(order.payment.total_amount)}
                                </p>
                                <Button asChild className="mt-4 w-full">
                                    <Link href={`/payments/${order.payment.id}/receipt`}>
                                        <Printer className="mr-1.5 size-4" />
                                        Cetak nota & garansi
                                    </Link>
                                </Button>
                            </section>
                        )}

                        {['pending', 'diagnosing'].includes(order.status) && (
                            <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 dark:border-rose-900 dark:bg-rose-950/20">
                                <h2 className="mb-2 text-sm font-semibold text-rose-800 dark:text-rose-300">
                                    Batalkan Pengajuan
                                </h2>
                                <p className="mb-3 text-xs text-muted-foreground">
                                    Pengajuan hanya bisa dibatalkan sebelum perbaikan dimulai.
                                </p>
                                <form onSubmit={handleCancel} className="space-y-3">
                                    <Input
                                        value={cancelForm.data.reason}
                                        onChange={(e) => cancelForm.setData('reason', e.target.value)}
                                        placeholder="Alasan pembatalan (opsional)"
                                        className="bg-card"
                                    />
                                    <Button
                                        type="submit"
                                        variant="destructive"
                                        className="w-full"
                                        disabled={cancelForm.processing}
                                    >
                                        Batalkan tiket
                                    </Button>
                                </form>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

CustomerServiceOrderShow.layout = {
    breadcrumbs: [
        { title: 'Servis Saya', href: '/customer/service-orders' },
        { title: 'Detail Tiket', href: '#' },
    ],
};
