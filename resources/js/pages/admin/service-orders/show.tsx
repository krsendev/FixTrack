import { Head, Link, useForm } from '@inertiajs/react';
import { CreditCard, Printer, UserCheck } from 'lucide-react';
import InputError from '@/components/input-error';
import { OrderProgressStepper } from '@/components/order-progress-stepper';
import { ServiceTimeline, type TimelineLog } from '@/components/service-timeline';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { APPROVAL_LABELS, formatDateTime, formatRupiah } from '@/lib/format';

type OrderDetail = {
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
    customer: { id: number; name: string; email: string; phone: string | null; address: string | null };
    technician: { id: number; name: string; email: string; phone: string | null } | null;
    device_category: { id: number; name: string };
    items: { id: number; description: string; fee: string }[];
    parts: { id: number; quantity: number; unit_price: string; subtotal: string; spare_part: { sku: string; name: string } }[];
    logs: TimelineLog[];
    payment: { id: number; invoice_number: string; total_amount: string; status: string; paid_at: string | null } | null;
};

export default function AdminServiceOrderShow({
    order,
    technicians,
}: {
    order: OrderDetail;
    technicians: { id: number; name: string }[];
}) {
    const assignForm = useForm({
        technician_id: order.technician?.id ? String(order.technician.id) : technicians[0]?.id ? String(technicians[0].id) : '',
        note: '',
    });

    const cancelForm = useForm({
        reason: '',
    });

    const itemsTotal = order.items.reduce((sum, i) => sum + Number(i.fee), 0);
    const partsTotal = order.parts.reduce((sum, p) => sum + Number(p.subtotal), 0);
    const grandTotal = itemsTotal + partsTotal;

    const canAssign = !['completed', 'cancelled'].includes(order.status);
    const canCancel = ['pending', 'diagnosing', 'waiting_approval'].includes(order.status);

    const submitAssign = (e: React.FormEvent) => {
        e.preventDefault();
        assignForm.post(`/admin/service-orders/${order.id}/assign`, {
            onSuccess: () => assignForm.setData('note', ''),
        });
    };

    const submitCancel = (e: React.FormEvent) => {
        e.preventDefault();
        if (!confirm(`Batalkan tiket ${order.ticket_code}?`)) return;
        cancelForm.post(`/admin/service-orders/${order.id}/cancel`);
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
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {order.device_category.name} • {formatDateTime(order.created_at)}
                                {order.serial_number ? (
                                    <>
                                        {' '}
                                        • SN: <span className="font-mono">{order.serial_number}</span>
                                    </>
                                ) : (
                                    ''
                                )}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={order.status} />
                            {order.status === 'ready_for_pickup' && (
                                <Button asChild size="sm">
                                    <Link href={`/admin/payments/orders/${order.id}`}>
                                        <CreditCard className="mr-1.5 size-4" />
                                        Proses Bayar
                                    </Link>
                                </Button>
                            )}
                            {order.payment?.status === 'paid' && (
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/payments/${order.payment.id}/receipt`}>
                                        <Printer className="mr-1.5 size-4" />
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

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
                            <h2 className="text-base font-semibold">Detail Kerusakan & Diagnosa</h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="rounded-xl bg-muted/60 p-4">
                                    <p className="text-xs font-medium text-muted-foreground">Keluhan Pelanggan</p>
                                    <p className="mt-1 text-sm leading-relaxed">{order.problem_description}</p>
                                </div>
                                <div className="rounded-xl bg-muted/60 p-4">
                                    <p className="text-xs font-medium text-muted-foreground">Hasil Diagnosa Teknisi</p>
                                    <p className="mt-1 text-sm leading-relaxed">
                                        {order.diagnosis_notes ?? 'Belum ada diagnosa dari teknisi.'}
                                    </p>
                                </div>
                            </div>
                            <div className="grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
                                <div>
                                    <p className="text-xs text-muted-foreground">Estimasi Biaya</p>
                                    <p className="font-semibold tabular-nums">{formatRupiah(order.estimated_cost)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Persetujuan Pelanggan</p>
                                    <p className="font-medium">{APPROVAL_LABELS[order.approval_status] ?? order.approval_status}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Masa Garansi</p>
                                    <p className="font-medium">{order.warranty_days} hari</p>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-border bg-card p-5">
                            <h2 className="mb-4 text-base font-semibold">Rincian Biaya Jasa & Sparepart</h2>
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
                                                    Belum ada rincian jasa atau sparepart yang dicatat.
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
                                                        <td className="py-2.5 pr-4">
                                                            {part.spare_part.name}
                                                            <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                                                                ({part.spare_part.sku})
                                                            </span>
                                                        </td>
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
                                            <td colSpan={3} className="py-3">Total Sementara</td>
                                            <td className="py-3 text-right tabular-nums text-primary">
                                                {formatRupiah(grandTotal > 0 ? grandTotal : order.estimated_cost)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-border bg-card p-5">
                            <h2 className="mb-5 text-base font-semibold">Riwayat Pengerjaan</h2>
                            <ServiceTimeline logs={order.logs} />
                        </section>
                    </div>

                    <div className="space-y-6">
                        <section className="rounded-2xl border border-border bg-card p-5 space-y-2 text-sm">
                            <h2 className="text-base font-semibold">Info Pelanggan</h2>
                            <p className="font-medium">{order.customer.name}</p>
                            <p className="text-muted-foreground">{order.customer.email}</p>
                            <p className="text-muted-foreground">{order.customer.phone ?? '-'}</p>
                            <p className="text-muted-foreground">{order.customer.address ?? '-'}</p>
                        </section>

                        {canAssign && (
                            <section className="rounded-2xl border border-border bg-card p-5">
                                <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
                                    <UserCheck className="size-4 text-primary" />
                                    Penugasan Teknisi
                                </h2>
                                <form onSubmit={submitAssign} className="space-y-3">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="technician_id">Pilih teknisi</Label>
                                        <select
                                            id="technician_id"
                                            value={assignForm.data.technician_id}
                                            onChange={(e) => assignForm.setData('technician_id', e.target.value)}
                                            className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                                            required
                                        >
                                            {technicians.map((t) => (
                                                <option key={t.id} value={String(t.id)}>
                                                    {t.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={assignForm.errors.technician_id} />
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="note">Catatan (opsional)</Label>
                                        <Input
                                            id="note"
                                            value={assignForm.data.note}
                                            onChange={(e) => assignForm.setData('note', e.target.value)}
                                            placeholder="Prioritas atau catatan unit"
                                        />
                                    </div>
                                    <Button type="submit" className="w-full" disabled={assignForm.processing}>
                                        {order.technician ? 'Perbarui penugasan' : 'Tugaskan teknisi'}
                                    </Button>
                                </form>
                            </section>
                        )}

                        {canCancel && (
                            <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 dark:border-rose-900 dark:bg-rose-950/20">
                                <h2 className="mb-3 text-sm font-semibold text-rose-800 dark:text-rose-300">
                                    Batalkan Tiket
                                </h2>
                                <form onSubmit={submitCancel} className="space-y-3">
                                    <Input
                                        value={cancelForm.data.reason}
                                        onChange={(e) => cancelForm.setData('reason', e.target.value)}
                                        placeholder="Alasan pembatalan (opsional)"
                                    />
                                    <Button
                                        type="submit"
                                        variant="destructive"
                                        className="w-full"
                                        disabled={cancelForm.processing}
                                    >
                                        Batalkan tiket servis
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

AdminServiceOrderShow.layout = {
    breadcrumbs: [
        { title: 'Tiket Servis', href: '/admin/service-orders' },
        { title: 'Detail Tiket', href: '#' },
    ],
};
