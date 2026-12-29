import { Head } from '@inertiajs/react';
import { AlertTriangle, Search } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { formatRupiah } from '@/lib/format';

type SparePart = {
    id: number;
    sku: string;
    name: string;
    stock: number;
    unit_price: string;
    min_stock_alert: number;
};

export default function TechnicianSparePartsIndex({ spareParts }: { spareParts: SparePart[] }) {
    const [search, setSearch] = useState('');

    const filtered = spareParts.filter((part) => {
        const q = search.trim().toLowerCase();
        return !q || part.name.toLowerCase().includes(q) || part.sku.toLowerCase().includes(q);
    });

    return (
        <>
            <Head title="Stok Sparepart" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-2xl font-semibold tracking-tight">Stok Sparepart</h1>
                    <div className="relative">
                        <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari SKU atau nama..."
                            className="w-56 pl-8"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border text-xs text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">SKU</th>
                                <th className="px-4 py-3 font-medium">Nama Sparepart</th>
                                <th className="px-4 py-3 font-medium">Harga Satuan</th>
                                <th className="px-4 py-3 font-medium">Stok Tersedia</th>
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
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}

TechnicianSparePartsIndex.layout = {
    breadcrumbs: [{ title: 'Stok Sparepart', href: '/technician/spare-parts' }],
};
