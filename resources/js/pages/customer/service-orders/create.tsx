import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatRupiah } from '@/lib/format';

type CatalogItem = {
    id: number;
    name: string;
    base_price: string;
    estimated_duration_hours: number;
};

type CategoryWithCatalogs = {
    id: number;
    name: string;
    description: string | null;
    service_catalogs: CatalogItem[];
};

export default function CustomerServiceOrderCreate({
    categories,
}: {
    categories: CategoryWithCatalogs[];
}) {
    const form = useForm({
        device_category_id: categories[0]?.id ? String(categories[0].id) : '',
        device_brand: '',
        device_model: '',
        serial_number: '',
        problem_description: '',
    });

    const selectedCategory = categories.find(
        (cat) => String(cat.id) === form.data.device_category_id,
    );

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/customer/service-orders');
    };

    return (
        <>
            <Head title="Ajukan Servis Baru" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Ajukan Servis Baru</h1>
                    <p className="text-sm text-muted-foreground">
                        Isi informasi perangkat dan keluhan Anda untuk mendapatkan kode tiket pelacakan.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <form
                        onSubmit={submit}
                        className="space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-2"
                    >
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

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="device_brand">Merek perangkat</Label>
                                <Input
                                    id="device_brand"
                                    value={form.data.device_brand}
                                    onChange={(e) => form.setData('device_brand', e.target.value)}
                                    placeholder="Contoh: Samsung, ASUS, Apple"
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
                                    placeholder="Contoh: Galaxy A54 / ZenBook 14"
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
                                placeholder="Membantu proses verifikasi garansi"
                            />
                            <InputError message={form.errors.serial_number} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="problem_description">Keluhan / gejala kerusakan</Label>
                            <textarea
                                id="problem_description"
                                rows={4}
                                value={form.data.problem_description}
                                onChange={(e) => form.setData('problem_description', e.target.value)}
                                placeholder="Ceritakan kerusakan yang dialami, misalnya layar bergaris, baterai cepat habis, atau tidak bisa charging..."
                                className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                                required
                            />
                            <InputError message={form.errors.problem_description} />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button asChild variant="outline">
                                <Link href="/customer/service-orders">Batal</Link>
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Kirim pengajuan servis
                            </Button>
                        </div>
                    </form>

                    <aside className="rounded-2xl border border-border bg-card p-5">
                        <h2 className="text-sm font-semibold">
                            Estimasi tarif jasa {selectedCategory?.name ?? ''}
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Tarif dasar jasa belum termasuk suku cadang. Biaya final diinformasikan setelah diagnosa teknisi.
                        </p>
                        <div className="mt-4 space-y-2.5">
                            {(selectedCategory?.service_catalogs ?? []).length === 0 ? (
                                <p className="text-xs text-muted-foreground">
                                    Belum ada referensi jasa untuk kategori ini.
                                </p>
                            ) : (
                                selectedCategory?.service_catalogs.map((item) => (
                                    <div
                                        key={item.id}
                                        className="rounded-xl border border-border bg-background p-3 text-sm"
                                    >
                                        <p className="font-medium">{item.name}</p>
                                        <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                                            <span className="font-semibold text-primary tabular-nums">
                                                {formatRupiah(item.base_price)}
                                            </span>
                                            <span>Est. {item.estimated_duration_hours} jam</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}

CustomerServiceOrderCreate.layout = {
    breadcrumbs: [
        { title: 'Servis Saya', href: '/customer/service-orders' },
        { title: 'Ajukan Servis', href: '/customer/service-orders/create' },
    ],
};
