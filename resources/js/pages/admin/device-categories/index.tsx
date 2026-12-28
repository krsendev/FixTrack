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

type DeviceCategory = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    service_catalogs_count: number;
    service_orders_count: number;
};

export default function DeviceCategoriesIndex({ categories }: { categories: DeviceCategory[] }) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<DeviceCategory | null>(null);

    const form = useForm({
        name: '',
        slug: '',
        description: '',
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (category: DeviceCategory) => {
        setEditing(category);
        form.setData({
            name: category.name,
            slug: category.slug,
            description: category.description ?? '',
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/device-categories/${editing.id}`, { onSuccess: () => setOpen(false) });
        } else {
            form.post('/admin/device-categories', { onSuccess: () => setOpen(false) });
        }
    };

    const handleDelete = (category: DeviceCategory) => {
        if (!confirm(`Hapus kategori "${category.name}"?`)) return;
        router.delete(`/admin/device-categories/${category.id}`);
    };

    return (
        <>
            <Head title="Kategori Perangkat" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Kategori Perangkat</h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola jenis perangkat yang dilayani oleh klinik servis.
                        </p>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus className="mr-1.5 size-4" />
                        Tambah kategori
                    </Button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Nama Kategori</th>
                                <th className="px-4 py-3 font-medium">Slug</th>
                                <th className="px-4 py-3 font-medium">Deskripsi</th>
                                <th className="px-4 py-3 font-medium">Jasa</th>
                                <th className="px-4 py-3 font-medium">Tiket</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                            {categories.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                                        Belum ada kategori perangkat.
                                    </td>
                                </tr>
                            ) : (
                                categories.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-muted/40">
                                        <td className="px-4 py-3 font-medium">{cat.name}</td>
                                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{cat.slug}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{cat.description ?? '-'}</td>
                                        <td className="px-4 py-3 tabular-nums">{cat.service_catalogs_count}</td>
                                        <td className="px-4 py-3 tabular-nums">{cat.service_orders_count}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" onClick={() => openEdit(cat)}>
                                                    <Pencil className="size-3.5" />
                                                </Button>
                                                <Button variant="destructive" size="sm" onClick={() => handleDelete(cat)}>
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
                                {editing ? 'Edit Kategori Perangkat' : 'Tambah Kategori Perangkat'}
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">Nama kategori</Label>
                                <Input
                                    id="name"
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="Contoh: Konsol Game"
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="slug">Slug (opsional)</Label>
                                <Input
                                    id="slug"
                                    value={form.data.slug}
                                    onChange={(e) => form.setData('slug', e.target.value)}
                                    placeholder="Kosongkan untuk dibuat otomatis"
                                />
                                <InputError message={form.errors.slug} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="description">Deskripsi</Label>
                                <Input
                                    id="description"
                                    value={form.data.description}
                                    onChange={(e) => form.setData('description', e.target.value)}
                                    placeholder="Keterangan singkat jenis perangkat"
                                />
                                <InputError message={form.errors.description} />
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={form.processing}>
                                    {editing ? 'Simpan perubahan' : 'Simpan kategori'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

DeviceCategoriesIndex.layout = {
    breadcrumbs: [{ title: 'Kategori Perangkat', href: '/admin/device-categories' }],
};
