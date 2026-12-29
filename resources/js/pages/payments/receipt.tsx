import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Printer, ShieldCheck } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { formatDate, formatDateTime, formatRupiah, PAYMENT_METHOD_LABELS } from '@/lib/format';

type ReceiptPayment = {
    id: number;
    invoice_number: string;
    service_total: string;
    parts_total: string;
    discount: string;
    total_amount: string;
    payment_method: string;
    status: string;
    paid_at: string | null;
    processor?: { id: number; name: string } | null;
    service_order: {
        id: number;
        ticket_code: string;
        device_brand: string;
        device_model: string;
        serial_number: string | null;
        warranty_days: number;
        completed_at: string | null;
        customer: { name: string; email: string; phone: string | null; address: string | null };
        technician?: { name: string } | null;
        device_category: { name: string };
        items: { id: number; description: string; fee: string }[];
        parts: { id: number; quantity: number; unit_price: string; subtotal: string; spare_part: { sku: string; name: string } }[];
    };
};

export default function PaymentReceipt({ payment }: { payment: ReceiptPayment }) {
    const { auth } = usePage().props;
    const order = payment.service_order;
    const backUrl = auth.user?.role === 'admin' ? '/admin/payments' : `/customer/service-orders/${order.id}`;

    const warrantyUntil = payment.paid_at
        ? new Date(new Date(payment.paid_at).getTime() + order.warranty_days * 86400000).toISOString()
        : null;

    return (
        <>
            <Head title={`Nota ${payment.invoice_number}`} />
            <div className="bg-dot-grid min-h-screen px-4 py-8 text-foreground">
                <div className="no-print mx-auto mb-4 flex max-w-2xl items-center justify-between gap-2">
                    <Button asChild variant="outline" size="sm" className="bg-card">
                        <Link href={backUrl}>
                            <ArrowLeft className="mr-1.5 size-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <Button size="sm" onClick={() => window.print()} className="font-semibold">
                            <Printer className="mr-1.5 size-4" />
                            Cetak Nota / PDF
                        </Button>
                    </div>
                </div>

                <article className="print-sheet surface-tactile mx-auto max-w-2xl overflow-hidden rounded-2xl border border-border bg-card">
                    <div className="flex flex-wrap items-start justify-between gap-4 px-8 py-6">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <AppLogoIcon className="size-5" />
                            </div>
                            <div>
                                <h1 className="font-display text-xl font-bold tracking-tight">FixTrack</h1>
                                <p className="text-xs text-muted-foreground">
                                    Nota Servis &amp; Garansi
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-mono text-sm font-bold text-primary">
                                {payment.invoice_number}
                            </p>
                            <p className="font-mono text-xs text-muted-foreground">
                                {order.ticket_code}
                            </p>
                            <span className="mt-1.5 inline-block rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                                Lunas
                            </span>
                        </div>
                    </div>

                    {/* Ticket Perforation Seam */}
                    <div className="no-print relative flex items-center">
                        <span className="-ml-2.5 size-5 shrink-0 rounded-full border border-border bg-background" />
                        <div className="w-full border-t border-dashed border-border" />
                        <span className="-mr-2.5 size-5 shrink-0 rounded-full border border-border bg-background" />
                    </div>

                    <div className="px-8 py-6">
                        <div className="grid gap-4 text-sm sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">Pelanggan</p>
                                <p className="font-display mt-0.5 font-bold">{order.customer.name}</p>
                                <p className="text-xs text-muted-foreground">{order.customer.phone ?? '-'}</p>
                                <p className="text-xs text-muted-foreground">{order.customer.address ?? '-'}</p>
                            </div>
                            <div className="sm:text-right">
                                <p className="text-xs font-medium text-muted-foreground">Perangkat</p>
                                <p className="font-display mt-0.5 font-bold">
                                    {order.device_brand} {order.device_model}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {order.device_category.name}
                                    {order.serial_number ? (
                                        <>
                                            {' '}
                                            • SN: <span className="font-mono">{order.serial_number}</span>
                                        </>
                                    ) : (
                                        ''
                                    )}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Teknisi: {order.technician?.name ?? '-'}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-y border-border text-xs text-muted-foreground">
                                    <tr>
                                        <th className="py-2.5 pr-4 font-medium">Deskripsi</th>
                                        <th className="py-2.5 pr-4 font-medium">Jumlah</th>
                                        <th className="py-2.5 text-right font-medium">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/70">
                                    {order.items.length === 0 && order.parts.length === 0 ? (
                                        <tr>
                                            <td className="py-2.5 pr-4">Biaya Servis</td>
                                            <td className="py-2.5 pr-4 tabular-nums">1</td>
                                            <td className="py-2.5 text-right tabular-nums">
                                                {formatRupiah(payment.service_total)}
                                            </td>
                                        </tr>
                                    ) : (
                                        <>
                                            {order.items.map((item) => (
                                                <tr key={`i-${item.id}`}>
                                                    <td className="py-2.5 pr-4">{item.description}</td>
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
                                                    <td className="py-2.5 pr-4 tabular-nums">{part.quantity}</td>
                                                    <td className="py-2.5 text-right tabular-nums">
                                                        {formatRupiah(part.subtotal)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal Jasa</span>
                                <span className="tabular-nums">{formatRupiah(payment.service_total)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal Sparepart</span>
                                <span className="tabular-nums">{formatRupiah(payment.parts_total)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Diskon</span>
                                <span className="tabular-nums">- {formatRupiah(payment.discount)}</span>
                            </div>
                            <div className="flex justify-between border-t border-border pt-2.5 text-base font-bold">
                                <span className="font-display">Total Dibayar</span>
                                <span className="tabular-nums text-primary">
                                    {formatRupiah(payment.total_amount)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background/70 p-4 text-xs">
                            <div className="flex items-start gap-2.5">
                                <ShieldCheck className="mt-0.5 size-4.5 shrink-0 text-primary" />
                                <div>
                                    <p className="font-display font-bold text-foreground">
                                        Garansi Servis {order.warranty_days} Hari
                                    </p>
                                    <p className="text-muted-foreground">
                                        Berlaku sampai {formatDate(warrantyUntil)} untuk kerusakan yang sama.
                                    </p>
                                </div>
                            </div>
                            <div className="text-right text-muted-foreground">
                                <p>Metode: {PAYMENT_METHOD_LABELS[payment.payment_method] ?? payment.payment_method}</p>
                                <p>Dibayar: {formatDateTime(payment.paid_at)}</p>
                                <p>Kasir: {payment.processor?.name ?? '-'}</p>
                            </div>
                        </div>
                    </div>
                </article>
            </div>
        </>
    );
}
