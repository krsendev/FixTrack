import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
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

type CategoryOption = { id: number; name: string };
type ServiceCatalog = {
    id: number;
    device_category_id: number;
    name: string;
    base_price: string;
    estimated_duration_hours: number;
    description: string | null;
    device_category?: CategoryOption;
};

export default function ServiceCatalogsIndex({
    catalogs,
    categories,
}: {
    catalogs: ServiceCatalog[];
    categories: CategoryOption[];
}) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<ServiceCatalog | null>(null);
    const [filterCat, setFilterCat] = useState<string>('all');

    const form = useForm({
        device_category_id: categories[0]?.id ? String(categories[0].id) : '',
        name: '',
        base_price: '',
        estimated_duration_hours: '2',
        description: '',
    });

    const filtered =
        filterCat === 'all'
            ? catalogs
            : catalogs.filter((c) => String(c.device_category_id) === filterCat);

    const openCreate = () => {
        setEditing(null);
        form.setData({
            device_category_id: categories[0]?.id ? String(categories[0].id) : '',
            name: '',
            base_price: '',
            estimated_duration_hours: '2',
            description: '',
        });
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (item: ServiceCatalog) => {
        setEditing(item);
        form.setData({
            device_category_id: String(item.device_category_id),
            name: item.name,
            base_price: String(Number(item.base_price)),
            estimated_duration_hours: String(item.estimated_duration_hours),
            description: item.description ?? '',
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/service-catalogs/${editing.id}`, { onSuccess: () => setOpen(false) });
        } else {
            form.post('/admin/service-catalogs', { onSuccess: () => setOpen(false) });
        }
    };

    const handleDelete = (item: ServiceCatalog) => {
        if (!confirm(`Hapus jasa "${item.name}"?`)) return;
        router.delete(`/admin/service-catalogs/${item.id}`);
    };

    return (
        <>
            <Head title="Katalog Jasa Servis" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Katalog Jasa Servis</h1>
                        <p className="text-sm text-muted-foreground">
                            Daftar layanan standar beserta tarif dasar dan estimasi durasi pengerjaan.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={filterCat}
                            onChange={(e) => setFilterCat(e.target.value)}
                            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
                        >
                            <option value="all">Semua Kategori</option>
                            {categories.map((c) => (
                                <option key={c.id} value={String(c.id)}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <Button onClick={openCreate}>
                            <Plus className="mr-1.5 size-4" />
                            Tambah jasa
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Nama Jasa</th>
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 font-medium">Tarif Dasar</th>
                                <th className="px-4 py-3 font-medium">Estimasi</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                                        Tidak ada katalog jasa untuk filter ini.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((item) => (
                                    <tr key={item.id} className="hover:bg-muted/40">
                                        <td className="px-4 py-3">
                                            <div className="font-medium">{item.name}</div>
                                            <div className="text-xs text-muted-foreground">{item.description ?? '-'}</div>
                                        </td>
                                        <td className="px-4 py-3">{item.device_category?.name ?? '-'}</td>
                                        <td className="px-4 py-3 font-medium tabular-nums">
                                            {formatRupiah(item.base_price)}
                                        </td>
                                        <td className="px-4 py-3 tabular-nums">
                                            {item.estimated_duration_hours} jam
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                                                    <Pencil className="size-3.5" />
                                                </Button>
                                                <Button variant="destructive" size="sm" onClick={() => handleDelete(item)}>
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editing ? 'Edit Katalog Jasa' : 'Tambah Katalog Jasa'}
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="device_category_id">Kategori perangkat</Label>
                                <select
                                    id="device_category_id"
                                    value={form.data.device_category_id}
                                    onChange={(e) => form.setData('device_category_id', e.target.value)}
                                    className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                                    required
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={String(c.id)}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={form.errors.device_category_id} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">Nama jasa servis</Label>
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
                                    <Label htmlFor="base_price">Tarif dasar (Rp)</Label>
                                    <Input
                                        id="base_price"
                                        type="number"
                                        min="0"
                                        value={form.data.base_price}
                                        onChange={(e) => form.setData('base_price', e.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.base_price} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="estimated_duration_hours">Estimasi (jam)</Label>
                                    <Input
                                        id="estimated_duration_hours"
                                        type="number"
                                        min="1"
                                        value={form.data.estimated_duration_hours}
                                        onChange={(e) => form.setData('estimated_duration_hours', e.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.estimated_duration_hours} />
                                </div>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="description">Deskripsi</Label>
                                <Input
                                    id="description"
                                    value={form.data.description}
                                    onChange={(e) => form.setData('description', e.target.value)}
                                />
                                <InputError message={form.errors.description} />
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={form.processing}>
                                    {editing ? 'Simpan perubahan' : 'Simpan jasa'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

ServiceCatalogsIndex.layout = {
    breadcrumbs: [{ title: 'Katalog Jasa', href: '/admin/service-catalogs' }],
};
