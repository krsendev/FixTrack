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

type Technician = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    address: string | null;
    technician_orders_count: number;
    active_orders_count: number;
};

export default function TechniciansIndex({ technicians }: { technicians: Technician[] }) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Technician | null>(null);

    const form = useForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: '',
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (tech: Technician) => {
        setEditing(tech);
        form.setData({
            name: tech.name,
            email: tech.email,
            password: '',
            phone: tech.phone ?? '',
            address: tech.address ?? '',
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/technicians/${editing.id}`, { onSuccess: () => setOpen(false) });
        } else {
            form.post('/admin/technicians', { onSuccess: () => setOpen(false) });
        }
    };

    const handleDelete = (tech: Technician) => {
        if (!confirm(`Hapus akun teknisi "${tech.name}"?`)) return;
        router.delete(`/admin/technicians/${tech.id}`);
    };

    return (
        <>
            <Head title="Data Teknisi" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Data Teknisi</h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola akun teknisi yang dapat ditugaskan menangani tiket servis.
                        </p>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus className="mr-1.5 size-4" />
                        Tambah teknisi
                    </Button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Nama</th>
                                <th className="px-4 py-3 font-medium">Email</th>
                                <th className="px-4 py-3 font-medium">No. Telepon</th>
                                <th className="px-4 py-3 font-medium">Tugas Aktif</th>
                                <th className="px-4 py-3 font-medium">Total Riwayat</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                            {technicians.map((tech) => (
                                <tr key={tech.id} className="hover:bg-muted/40">
                                    <td className="px-4 py-3">
                                        <div className="font-medium">{tech.name}</div>
                                        <div className="text-xs text-muted-foreground">{tech.address ?? '-'}</div>
                                    </td>
                                    <td className="px-4 py-3">{tech.email}</td>
                                    <td className="px-4 py-3">{tech.phone ?? '-'}</td>
                                    <td className="px-4 py-3 font-semibold tabular-nums">{tech.active_orders_count}</td>
                                    <td className="px-4 py-3 tabular-nums">{tech.technician_orders_count}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="sm" onClick={() => openEdit(tech)}>
                                                <Pencil className="size-3.5" />
                                            </Button>
                                            <Button variant="destructive" size="sm" onClick={() => handleDelete(tech)}>
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editing ? 'Edit Data Teknisi' : 'Tambah Teknisi Baru'}
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">Nama lengkap</Label>
                                <Input
                                    id="name"
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="email">Email login</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    required
                                />
                                <InputError message={form.errors.email} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="password">
                                    {editing ? 'Kata sandi baru (opsional)' : 'Kata sandi'}
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    required={!editing}
                                    minLength={8}
                                />
                                <InputError message={form.errors.password} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="phone">No. telepon</Label>
                                <Input
                                    id="phone"
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                />
                                <InputError message={form.errors.phone} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="address">Alamat</Label>
                                <Input
                                    id="address"
                                    value={form.data.address}
                                    onChange={(e) => form.setData('address', e.target.value)}
                                />
                                <InputError message={form.errors.address} />
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={form.processing}>
                                    {editing ? 'Simpan perubahan' : 'Simpan teknisi'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

TechniciansIndex.layout = {
    breadcrumbs: [{ title: 'Data Teknisi', href: '/admin/technicians' }],
};
