import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, PackagePlus, Plus, Trash2, Wrench } from 'lucide-react';
import InputError from '@/components/input-error';
import { OrderProgressStepper } from '@/components/order-progress-stepper';
import { ServiceTimeline, type TimelineLog } from '@/components/service-timeline';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDateTime, formatRupiah } from '@/lib/format';

type CatalogOpt = { id: number; name: string; base_price: string };
type SparePartOpt = { id: number; sku: string; name: string; stock: number; unit_price: string; min_stock_alert: number };

type TechOrderDetail = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    serial_number: string | null;
    problem_description: string;
    diagnosis_notes: string | null;
    estimated_cost: string | null;
    estimated_completion_at: string | null;
    approval_status: string;
    status: string;
    created_at: string;
    customer: { id: number; name: string; phone: string | null };
    device_category: { id: number; name: string };
    items: { id: number; description: string; fee: string }[];
    parts: { id: number; quantity: number; unit_price: string; subtotal: string; spare_part: { sku: string; name: string; stock: number } }[];
    logs: TimelineLog[];
};

export default function TechnicianServiceOrderShow({
    order,
    catalogs,
    spareParts,
}: {
    order: TechOrderDetail;
    catalogs: CatalogOpt[];
    spareParts: SparePartOpt[];
}) {
    const canDiagnose = ['diagnosing', 'waiting_approval'].includes(order.status);
    const canEditRepair = ['in_progress', 'ready_for_pickup'].includes(order.status);
    const canMarkReady = order.status === 'in_progress';

    const diagnoseForm = useForm({
        diagnosis_notes: order.diagnosis_notes ?? '',
        estimated_cost: order.estimated_cost ? String(Number(order.estimated_cost)) : '',
        estimated_completion_at: order.estimated_completion_at
            ? order.estimated_completion_at.slice(0, 10)
            : '',
    });

    const logForm = useForm({ note: '' });

    const itemForm = useForm({
        service_catalog_id: catalogs[0]?.id ? String(catalogs[0].id) : '',
        description: '',
        fee: catalogs[0] ? String(Number(catalogs[0].base_price)) : '',
    });

    const partForm = useForm({
        spare_part_id: spareParts[0]?.id ? String(spareParts[0].id) : '',
        quantity: '1',
    });

    const readyForm = useForm({ note: '' });

    const itemsTotal = order.items.reduce((s, i) => s + Number(i.fee), 0);
    const partsTotal = order.parts.reduce((s, p) => s + Number(p.subtotal), 0);
    const total = itemsTotal + partsTotal;

    const handleCatalogChange = (value: string) => {
        const selected = catalogs.find((c) => String(c.id) === value);
        itemForm.setData({
            service_catalog_id: value,
            description: selected ? '' : itemForm.data.description,
            fee: selected ? String(Number(selected.base_price)) : '',
        });
    };

    const submitDiagnose = (e: React.FormEvent) => {
        e.preventDefault();
        diagnoseForm.post(`/technician/service-orders/${order.id}/diagnose`);
    };

    const submitLog = (e: React.FormEvent) => {
        e.preventDefault();
        logForm.post(`/technician/service-orders/${order.id}/logs`, {
            onSuccess: () => logForm.reset(),
        });
    };

    const submitItem = (e: React.FormEvent) => {
        e.preventDefault();
        itemForm.post(`/technician/service-orders/${order.id}/items`, {
            onSuccess: () => itemForm.setData({ ...itemForm.data, description: '' }),
        });
    };

    const submitPart = (e: React.FormEvent) => {
        e.preventDefault();
        partForm.post(`/technician/service-orders/${order.id}/parts`, {
            onSuccess: () => partForm.setData({ ...partForm.data, quantity: '1' }),
        });
    };

    const removeItem = (id: number) => {
        if (!confirm('Hapus rincian jasa ini?')) return;
        router.delete(`/technician/service-orders/${order.id}/items/${id}`);
    };

    const removePart = (id: number) => {
        if (!confirm('Batalkan pemakaian sparepart ini? Stok akan dikembalikan.')) return;
        router.delete(`/technician/service-orders/${order.id}/parts/${id}`);
    };

    const handleReady = (e: React.FormEvent) => {
        e.preventDefault();
        if (!confirm('Tandai perangkat sudah selesai diperbaiki & siap diambil?')) return;
        readyForm.post(`/technician/service-orders/${order.id}/ready`);
    };

    return (
        <>
            <Head title={`Workbench ${order.ticket_code}`} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="surface-tactile overflow-hidden rounded-2xl border border-border bg-card">
                    <div className="flex flex-wrap items-start justify-between gap-4 px-6 py-5">
                        <div>
                            <p className="font-mono text-xs font-semibold text-primary">{order.ticket_code}</p>
                            <h1 className="font-display mt-0.5 text-2xl font-bold tracking-tight">
                                {order.device_brand} {order.device_model}
                            </h1>
                            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                                {order.device_category.name} · {order.customer.name} · {formatDateTime(order.created_at)}
                            </p>
                        </div>
                        <StatusBadge status={order.status} />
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
                        <section className="rounded-2xl border border-border bg-card p-5">
                            <h2 className="text-sm font-semibold text-muted-foreground">Keluhan Pelanggan</h2>
                            <p className="mt-2 text-sm leading-relaxed">{order.problem_description}</p>
                            {order.serial_number && (
                                <p className="mt-2 font-mono text-xs text-muted-foreground">
                                    Serial / IMEI: {order.serial_number}
                                </p>
                            )}
                        </section>

                        {canDiagnose && (
                            <section className="rounded-2xl border border-sky-200 bg-card p-5 dark:border-sky-900">
                                <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
                                    <Wrench className="size-4 text-primary" />
                                    Input Diagnosa & Estimasi Biaya
                                </h2>
                                <form onSubmit={submitDiagnose} className="space-y-4">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="diagnosis_notes">Hasil pemeriksaan / diagnosa</Label>
                                        <textarea
                                            id="diagnosis_notes"
                                            rows={3}
                                            value={diagnoseForm.data.diagnosis_notes}
                                            onChange={(e) => diagnoseForm.setData('diagnosis_notes', e.target.value)}
                                            placeholder="Jelaskan temuan kerusakan dan tindakan yang diperlukan..."
                                            className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                                            required
                                        />
                                        <InputError message={diagnoseForm.errors.diagnosis_notes} />
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="estimated_cost">Estimasi biaya (Rp)</Label>
                                            <Input
                                                id="estimated_cost"
                                                type="number"
                                                min="0"
                                                value={diagnoseForm.data.estimated_cost}
                                                onChange={(e) => diagnoseForm.setData('estimated_cost', e.target.value)}
                                                required
                                            />
                                            <InputError message={diagnoseForm.errors.estimated_cost} />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="estimated_completion_at">Target selesai (opsional)</Label>
                                            <Input
                                                id="estimated_completion_at"
                                                type="date"
                                                value={diagnoseForm.data.estimated_completion_at}
                                                onChange={(e) =>
                                                    diagnoseForm.setData('estimated_completion_at', e.target.value)
                                                }
                                            />
                                            <InputError message={diagnoseForm.errors.estimated_completion_at} />
                                        </div>
                                    </div>
                                    <Button type="submit" disabled={diagnoseForm.processing}>
                                        Kirim diagnosa ke pelanggan
                                    </Button>
                                </form>
                            </section>
                        )}

                        {order.status === 'waiting_approval' && (
                            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                                Menunggu pelanggan menyetujui estimasi biaya{' '}
                                <strong>{formatRupiah(order.estimated_cost)}</strong> sebelum pengerjaan & pemakaian sparepart dapat dimulai.
                            </div>
                        )}

                        {/* Rincian Jasa & Sparepart */}
                        <section className="rounded-2xl border border-border bg-card p-5 space-y-5">
                            <div className="flex items-center justify-between">
                                <h2 className="text-base font-semibold">Rincian Jasa & Pemakaian Sparepart</h2>
                                <span className="text-sm font-semibold tabular-nums text-primary">
                                    Total: {formatRupiah(total)}
                                </span>
                            </div>

                            {canEditRepair && (
                                <div className="grid gap-4 lg:grid-cols-2">
                                    <form
                                        onSubmit={submitItem}
                                        className="space-y-3 rounded-xl border border-border bg-background p-4"
                                    >
                                        <h3 className="text-xs font-semibold text-foreground">
                                            Tambah Jasa Perbaikan
                                        </h3>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="service_catalog_id">Referensi katalog</Label>
                                            <select
                                                id="service_catalog_id"
                                                value={itemForm.data.service_catalog_id}
                                                onChange={(e) => handleCatalogChange(e.target.value)}
                                                className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                                            >
                                                <option value="">Jasa custom (isi manual)</option>
                                                {catalogs.map((cat) => (
                                                    <option key={cat.id} value={String(cat.id)}>
                                                        {cat.name} ({formatRupiah(cat.base_price)})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="description">Nama / deskripsi jasa</Label>
                                            <Input
                                                id="description"
                                                value={itemForm.data.description}
                                                onChange={(e) => itemForm.setData('description', e.target.value)}
                                                placeholder="Kosongkan jika ikut nama katalog"
                                                required={!itemForm.data.service_catalog_id}
                                            />
                                            <InputError message={itemForm.errors.description} />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="fee">Biaya jasa (Rp)</Label>
                                            <Input
                                                id="fee"
                                                type="number"
                                                min="0"
                                                value={itemForm.data.fee}
                                                onChange={(e) => itemForm.setData('fee', e.target.value)}
                                                required={!itemForm.data.service_catalog_id}
                                            />
                                            <InputError message={itemForm.errors.fee} />
                                        </div>
                                        <Button type="submit" size="sm" className="w-full" disabled={itemForm.processing}>
                                            <Plus className="mr-1.5 size-3.5" />
                                            Tambah jasa
                                        </Button>
                                    </form>

                                    <form
                                        onSubmit={submitPart}
                                        className="space-y-3 rounded-xl border border-border bg-background p-4"
                                    >
                                        <h3 className="text-xs font-semibold text-foreground">
                                            Catat Pemakaian Sparepart
                                        </h3>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="spare_part_id">Pilih sparepart</Label>
                                            <select
                                                id="spare_part_id"
                                                value={partForm.data.spare_part_id}
                                                onChange={(e) => partForm.setData('spare_part_id', e.target.value)}
                                                className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                                                required
                                            >
                                                {spareParts.map((sp) => (
                                                    <option key={sp.id} value={String(sp.id)}>
                                                        {sp.name} — Stok: {sp.stock} ({formatRupiah(sp.unit_price)})
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError message={partForm.errors.spare_part_id} />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="quantity">Jumlah dipakai</Label>
                                            <Input
                                                id="quantity"
                                                type="number"
                                                min="1"
                                                max="100"
                                                value={partForm.data.quantity}
                                                onChange={(e) => partForm.setData('quantity', e.target.value)}
                                                required
                                            />
                                            <InputError message={partForm.errors.quantity} />
                                        </div>
                                        <Button type="submit" size="sm" className="w-full" disabled={partForm.processing}>
                                            <PackagePlus className="mr-1.5 size-3.5" />
                                            Pakai sparepart
                                        </Button>
                                    </form>
                                </div>
                            )}

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border text-xs text-muted-foreground">
                                        <tr>
                                            <th className="py-2 pr-4 font-medium">Item</th>
                                            <th className="py-2 pr-4 font-medium">Jenis</th>
                                            <th className="py-2 pr-4 font-medium">Qty</th>
                                            <th className="py-2 pr-4 text-right font-medium">Subtotal</th>
                                            {canEditRepair && <th className="py-2 text-right font-medium">Aksi</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/70">
                                        {order.items.length === 0 && order.parts.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="py-6 text-center text-muted-foreground">
                                                    Belum ada jasa atau sparepart tercatat.
                                                </td>
                                            </tr>
                                        ) : (
                                            <>
                                                {order.items.map((item) => (
                                                    <tr key={`i-${item.id}`}>
                                                        <td className="py-2.5 pr-4">{item.description}</td>
                                                        <td className="py-2.5 pr-4 text-xs text-muted-foreground">Jasa</td>
                                                        <td className="py-2.5 pr-4 tabular-nums">1</td>
                                                        <td className="py-2.5 pr-4 text-right tabular-nums">
                                                            {formatRupiah(item.fee)}
                                                        </td>
                                                        {canEditRepair && (
                                                            <td className="py-2.5 text-right">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => removeItem(item.id)}
                                                                >
                                                                    <Trash2 className="size-3.5 text-destructive" />
                                                                </Button>
                                                            </td>
                                                        )}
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
                                                        <td className="py-2.5 pr-4 text-right tabular-nums">
                                                            {formatRupiah(part.subtotal)}
                                                        </td>
                                                        {canEditRepair && (
                                                            <td className="py-2.5 text-right">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => removePart(part.id)}
                                                                >
                                                                    <Trash2 className="size-3.5 text-destructive" />
                                                                </Button>
                                                            </td>
                                                        )}
                                                    </tr>
                                                ))}
                                            </>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-border bg-card p-5">
                            <h2 className="mb-5 text-base font-semibold">Riwayat Progres (Timeline)</h2>
                            <ServiceTimeline logs={order.logs} />
                        </section>
                    </div>

                    <div className="space-y-6">
                        {canMarkReady && (
                            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900 dark:bg-emerald-950/20">
                                <h2 className="mb-2 flex items-center gap-2 text-base font-semibold text-emerald-900 dark:text-emerald-200">
                                    <CheckCircle2 className="size-4" />
                                    Selesaikan Perbaikan
                                </h2>
                                <p className="mb-3 text-xs text-emerald-800/90 dark:text-emerald-300">
                                    Pastikan unit sudah diuji dan seluruh jasa/sparepart sudah dicatat.
                                </p>
                                <form onSubmit={handleReady} className="space-y-3">
                                    <Input
                                        value={readyForm.data.note}
                                        onChange={(e) => readyForm.setData('note', e.target.value)}
                                        placeholder="Catatan uji akhir (opsional)"
                                        className="bg-card"
                                    />
                                    <Button type="submit" className="w-full" disabled={readyForm.processing}>
                                        Tandai siap diambil
                                    </Button>
                                </form>
                            </section>
                        )}

                        {!['completed', 'cancelled'].includes(order.status) && (
                            <section className="rounded-2xl border border-border bg-card p-5">
                                <h2 className="mb-3 text-base font-semibold">Tambah Catatan Progres</h2>
                                <form onSubmit={submitLog} className="space-y-3">
                                    <textarea
                                        rows={3}
                                        value={logForm.data.note}
                                        onChange={(e) => logForm.setData('note', e.target.value)}
                                        placeholder="Contoh: Sedang kalibrasi baterai dan uji pengisian daya..."
                                        className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                                        required
                                    />
                                    <InputError message={logForm.errors.note} />
                                    <Button type="submit" variant="outline" className="w-full" disabled={logForm.processing}>
                                        Simpan log progres
                                    </Button>
                                </form>
                            </section>
                        )}

                        <section className="rounded-2xl border border-border bg-card p-5 text-sm space-y-1.5">
                            <h2 className="mb-2 text-base font-semibold">Kontak Pelanggan</h2>
                            <p className="font-medium">{order.customer.name}</p>
                            <p className="text-muted-foreground">{order.customer.phone ?? '-'}</p>
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}

TechnicianServiceOrderShow.layout = {
    breadcrumbs: [
        { title: 'Tugas Servis', href: '/technician/service-orders' },
        { title: 'Workbench', href: '#' },
    ],
};
