import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type CustomerOpt = { id: number; name: string; email: string; phone: string | null };
type TechOpt = { id: number; name: string };
type CategoryOpt = { id: number; name: string };

export default function AdminServiceOrderCreate({
    customers,
    technicians,
    categories,
}: {
    customers: CustomerOpt[];
    technicians: TechOpt[];
    categories: CategoryOpt[];
}) {
    const form = useForm({
        customer_id: customers[0]?.id ? String(customers[0].id) : '',
        technician_id: '',
        device_category_id: categories[0]?.id ? String(categories[0].id) : '',
        device_brand: '',
        device_model: '',
        serial_number: '',
        problem_description: '',
        warranty_days: '30',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/service-orders');
    };

    return (
        <>
            <Head title="Input Servis Baru" />
            <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Input Servis Baru</h1>
                    <p className="text-sm text-muted-foreground">
                        Daftarkan perangkat pelanggan yang datang langsung ke konter servis.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-5 rounded-2xl border border-border bg-card p-6"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="customer_id">Pelanggan</Label>
                            <select
                                id="customer_id"
                                value={form.data.customer_id}
                                onChange={(e) => form.setData('customer_id', e.target.value)}
                                className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                                required
                            >
                                {customers.map((c) => (
                                    <option key={c.id} value={String(c.id)}>
                                        {c.name} ({c.email})
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.customer_id} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="technician_id">Tugaskan teknisi (opsional)</Label>
                            <select
                                id="technician_id"
                                value={form.data.technician_id}
                                onChange={(e) => form.setData('technician_id', e.target.value)}
                                className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                            >
                                <option value="">Tugaskan nanti</option>
                                {technicians.map((t) => (
                                    <option key={t.id} value={String(t.id)}>
                                        {t.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.technician_id} />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="device_category_id">Kategori perangkat</Label>
                            <select
                                id="device_category_id"
                                value={form.data.device_category_id}
                                onChange={(e) => form.setData('device_category_id', e.target.value)}
                                className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                                required
                            >
                                {categories.map((cat) => (
                                    <option key={cat.id} value={String(cat.id)}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.device_category_id} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="warranty_days">Garansi standar (hari)</Label>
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
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="device_brand">Merek perangkat</Label>
                            <Input
                                id="device_brand"
                                value={form.data.device_brand}
                                onChange={(e) => form.setData('device_brand', e.target.value)}
                                placeholder="Contoh: Apple, Lenovo, Samsung"
                                required
                            />
                            <InputError message={form.errors.device_brand} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="device_model">Tipe / model</Label>
                            <Input
                                id="device_model"
                                value={form.data.device_model}
                                onChange={(e) => form.setData('device_model', e.target.value)}
                                placeholder="Contoh: MacBook Air M2"
                                required
                            />
                            <InputError message={form.errors.device_model} />
                        </div>
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="serial_number">Nomor seri / IMEI (opsional)</Label>
                        <Input
                            id="serial_number"
                            value={form.data.serial_number}
                            onChange={(e) => form.setData('serial_number', e.target.value)}
                            placeholder="Kosongkan jika tidak tersedia"
                        />
                        <InputError message={form.errors.serial_number} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="problem_description">Keluhan / deskripsi kerusakan</Label>
                        <textarea
                            id="problem_description"
                            rows={4}
                            value={form.data.problem_description}
                            onChange={(e) => form.setData('problem_description', e.target.value)}
                            placeholder="Jelaskan gejala kerusakan perangkat secara detail..."
                            className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                            required
                        />
                        <InputError message={form.errors.problem_description} />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button asChild variant="outline">
                            <Link href="/admin/service-orders">Batal</Link>
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Buat tiket servis
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

AdminServiceOrderCreate.layout = {
    breadcrumbs: [
        { title: 'Tiket Servis', href: '/admin/service-orders' },
        { title: 'Input Servis Baru', href: '/admin/service-orders/create' },
    ],
};
