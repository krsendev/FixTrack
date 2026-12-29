import { Head, router, useForm } from '@inertiajs/react';
import { AlertTriangle, PackagePlus, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatRupiah } from '@/lib/format';

type SparePart = {
    id: number;
    sku: string;
    name: string;
    stock: number;
    unit_price: string;
    min_stock_alert: number;
    service_order_parts_count: number;
};

export default function AdminSparePartsIndex({ spareParts }: { spareParts: SparePart[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<SparePart | null>(null);
    const [restockTarget, setRestockTarget] = useState<SparePart | null>(null);

    const form = useForm({
        sku: '',
        name: '',
        stock: '0',
        unit_price: '',
        min_stock_alert: '5',
    });

    const restockForm = useForm({ quantity: '1' });

    const filtered = spareParts.filter((part) => {
        const q = search.trim().toLowerCase();
        return !q || part.name.toLowerCase().includes(q) || part.sku.toLowerCase().includes(q);
    });

    const openCreate = () => {
        setEditing(null);
        form.setData({ sku: '', name: '', stock: '0', unit_price: '', min_stock_alert: '5' });
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (part: SparePart) => {
        setEditing(part);
        form.setData({
            sku: part.sku,
            name: part.name,
            stock: String(part.stock),
            unit_price: String(Number(part.unit_price)),
            min_stock_alert: String(part.min_stock_alert),
        });
        form.clearErrors();
        setOpen(true);
    };

    const openRestock = (part: SparePart) => {
        setRestockTarget(part);
        restockForm.setData({ quantity: '1' });
        restockForm.clearErrors();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/spare-parts/${editing.id}`, { onSuccess: () => setOpen(false) });
        } else {
            form.post('/admin/spare-parts', { onSuccess: () => setOpen(false) });
        }
    };

    const submitRestock = (e: React.FormEvent) => {
        e.preventDefault();
        if (!restockTarget) return;
        restockForm.post(`/admin/spare-parts/${restockTarget.id}/restock`, {
            onSuccess: () => setRestockTarget(null),
        });
    };

    const handleDelete = (part: SparePart) => {
        if (!confirm(`Hapus sparepart "${part.name}"?`)) return;
        router.delete(`/admin/spare-parts/${part.id}`);
    };

    return (
        <>
            <Head title="Stok Sparepart" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-2xl font-semibold tracking-tight">Stok Sparepart</h1>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                            <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari SKU atau nama..."
                                className="w-56 pl-8"
                            />
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-1.5 size-4" />
                            Tambah sparepart
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">SKU</th>
                                <th className="px-4 py-3 font-medium">Nama Sparepart</th>
                                <th className="px-4 py-3 font-medium">Harga Satuan</th>
                                <th className="px-4 py-3 font-medium">Stok</th>
                                <th className="px-4 py-3 font-medium">Dipakai</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                            {filtered.map((part) => {
                                const lowStock = part.stock <= part.min_stock_alert;
                                return (
                                    <tr key={part.id} className="hover:bg-muted/40">
                                        <td className="px-4 py-3 font-mono text-xs font-medium">{part.sku}</td>
                                        <td className="px-4 py-3 font-medium">{part.name}</td>
                                        <td className="px-4 py-3 tabular-nums">{formatRupiah(part.unit_price)}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                                                    <div
                                                        className={`h-full rounded-full ${lowStock ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                                        style={{
                                                            width: `${Math.min(100, Math.round((part.stock / Math.max(part.min_stock_alert * 3, 1)) * 100))}%`,
                                                        }}
                                                    />
                                                </div>
                                                <span className="font-semibold tabular-nums">{part.stock}</span>
                                                {lowStock && (
                                                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                                                        <AlertTriangle className="size-3" />
                                                        Stok menipis
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 tabular-nums">{part.service_order_parts_count}x</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" onClick={() => openRestock(part)}>
                                                    <PackagePlus className="mr-1 size-3.5" />
                                                    Restock
                                                </Button>
                                                <Button variant="outline" size="sm" onClick={() => openEdit(part)}>
                                                    <Pencil className="size-3.5" />
                                                </Button>
                                                <Button variant="destructive" size="sm" onClick={() => handleDelete(part)}>
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editing ? 'Edit Sparepart' : 'Tambah Sparepart'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="sku">Kode SKU</Label>
                                    <Input
                                        id="sku"
                                        value={form.data.sku}
                                        onChange={(e) => form.setData('sku', e.target.value)}
                                        placeholder="SKU-BAT-02"
                                        required
                                    />
                                    <InputError message={form.errors.sku} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="unit_price">Harga satuan (Rp)</Label>
                                    <Input
                                        id="unit_price"
                                        type="number"
                                        min="0"
                                        value={form.data.unit_price}
                                        onChange={(e) => form.setData('unit_price', e.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.unit_price} />
                                </div>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">Nama sparepart</Label>
                                <Input
                                    id="name"
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="stock">Stok saat ini</Label>
                                    <Input
                                        id="stock"
                                        type="number"
                                        min="0"
                                        value={form.data.stock}
                                        onChange={(e) => form.setData('stock', e.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.stock} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="min_stock_alert">Batas alert minimum</Label>
                                    <Input
                                        id="min_stock_alert"
                                        type="number"
                                        min="0"
                                        value={form.data.min_stock_alert}
                                        onChange={(e) => form.setData('min_stock_alert', e.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.min_stock_alert} />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={form.processing}>
                                    {editing ? 'Simpan perubahan' : 'Simpan sparepart'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                <Dialog open={restockTarget !== null} onOpenChange={(isOpen) => !isOpen && setRestockTarget(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Restock: {restockTarget?.name}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submitRestock} className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Stok saat ini:{' '}
                                <span className="font-semibold text-foreground tabular-nums">
                                    {restockTarget?.stock}
                                </span>
                            </p>
                            <div className="grid gap-1.5">
                                <Label htmlFor="quantity">Jumlah tambahan masuk</Label>
                                <Input
                                    id="quantity"
                                    type="number"
                                    min="1"
                                    max="10000"
                                    value={restockForm.data.quantity}
                                    onChange={(e) => restockForm.setData('quantity', e.target.value)}
                                    required
                                />
                                <InputError message={restockForm.errors.quantity} />
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setRestockTarget(null)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={restockForm.processing}>
                                    Tambah stok
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

AdminSparePartsIndex.layout = {
    breadcrumbs: [{ title: 'Stok Sparepart', href: '/admin/spare-parts' }],
};
