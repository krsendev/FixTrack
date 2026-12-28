import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatRupiah } from '@/lib/format';

type PaymentOrderDetail = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    warranty_days: number;
    estimated_cost: string | null;
    customer: { id: number; name: string; email: string; phone: string | null };
    technician: { id: number; name: string } | null;
    device_category: { id: number; name: string };
    items: { id: number; description: string; fee: string }[];
    parts: { id: number; quantity: number; unit_price: string; subtotal: string; spare_part: { sku: string; name: string } }[];
};

export default function AdminPaymentCreate({
    order,
    totals,
}: {
    order: PaymentOrderDetail;
    totals: { service_total: number; parts_total: number; gross_total: number };
}) {
    const form = useForm({
        payment_method: 'qris',
        discount: '0',
        warranty_days: String(order.warranty_days ?? 30),
    });

    const discountValue = Math.max(0, Number(form.data.discount) || 0);
    const finalTotal = Math.max(0, totals.gross_total - discountValue);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/admin/payments/orders/${order.id}`);
    };

    return (
        <>
            <Head title={`Bayar ${order.ticket_code}`} />
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <p className="font-mono text-sm font-semibold text-primary">{order.ticket_code}</p>
                    <h1 className="text-2xl font-semibold tracking-tight">Proses Pembayaran</h1>
                    <p className="text-sm text-muted-foreground">
                        Pelanggan: {order.customer.name} · {order.device_brand} {order.device_model}
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-5">
                    <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-3">
                        <h2 className="mb-4 text-base font-semibold">Rincian Tagihan</h2>
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border text-xs text-muted-foreground">
                                <tr>
                                    <th className="py-2 pr-4 font-medium">Item</th>
                                    <th className="py-2 pr-4 font-medium">Qty</th>
                                    <th className="py-2 text-right font-medium">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                                {order.items.length === 0 && order.parts.length === 0 ? (
                                    <tr>
                                        <td className="py-2.5 pr-4">Biaya Servis (berdasarkan estimasi disetujui)</td>
                                        <td className="py-2.5 pr-4 tabular-nums">1</td>
                                        <td className="py-2.5 text-right tabular-nums">
                                            {formatRupiah(totals.service_total)}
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
                                                    <span className="ml-1 font-mono text-xs text-muted-foreground">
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

                        <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal Jasa</span>
                                <span className="tabular-nums">{formatRupiah(totals.service_total)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal Sparepart</span>
                                <span className="tabular-nums">{formatRupiah(totals.parts_total)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Diskon</span>
                                <span className="tabular-nums text-rose-600">
                                    - {formatRupiah(discountValue)}
                                </span>
                            </div>
                            <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                                <span>Total Akhir</span>
                                <span className="tabular-nums text-primary">{formatRupiah(finalTotal)}</span>
                            </div>
                        </div>
                    </section>

                    <form
                        onSubmit={submit}
                        className="space-y-4 rounded-2xl border border-border bg-card p-5 lg:col-span-2"
                    >
                        <h2 className="text-base font-semibold">Konfirmasi Kasir</h2>

                        <div className="grid gap-1.5">
                            <Label htmlFor="payment_method">Metode pembayaran</Label>
                            <select
                                id="payment_method"
                                value={form.data.payment_method}
                                onChange={(e) => form.setData('payment_method', e.target.value)}
                                className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                                required
                            >
                                <option value="qris">QRIS</option>
                                <option value="transfer">Transfer Bank</option>
                                <option value="cash">Tunai</option>
                            </select>
                            <InputError message={form.errors.payment_method} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="discount">Diskon (Rp)</Label>
                            <Input
                                id="discount"
                                type="number"
                                min="0"
                                max={totals.gross_total}
                                value={form.data.discount}
                                onChange={(e) => form.setData('discount', e.target.value)}
                            />
                            <InputError message={form.errors.discount} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="warranty_days">Masa garansi (hari)</Label>
                            <Input
                                id="warranty_days"
                                type="number"
                                min="0"
                                max="365"
                                value={form.data.warranty_days}
                                onChange={(e) => form.setData('warranty_days', e.target.value)}
                            />
                            <InputError message={form.errors.warranty_days} />
                        </div>

                        <div className="flex flex-col gap-2 pt-2">
                            <Button type="submit" disabled={form.processing}>
                                Lunasi & terbitkan nota
                            </Button>
                            <Button asChild variant="outline">
                                <Link href="/admin/payments">Kembali</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

AdminPaymentCreate.layout = {
    breadcrumbs: [
        { title: 'Kasir & Pembayaran', href: '/admin/payments' },
        { title: 'Proses Pembayaran', href: '#' },
    ],
};
