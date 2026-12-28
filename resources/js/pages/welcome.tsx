import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    Laptop,
    Monitor,
    Search,
    ShieldCheck,
    Smartphone,
    Tablet,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRupiah } from '@/lib/format';
import { dashboard, login, register } from '@/routes';

type ServiceCatalogItem = {
    id: number;
    name: string;
    base_price: string;
    estimated_duration_hours: number;
    description: string | null;
};

type CategoryWithCatalogs = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    service_catalogs: ServiceCatalogItem[];
};

const WORKFLOW_PREVIEW = [
    {
        step: '1',
        title: 'Pengajuan & Tiket',
        detail: 'Dapatkan kode tiket unik saat unit diserahkan atau didaftarkan online.',
        status: 'pending',
    },
    {
        step: '2',
        title: 'Diagnosa & Estimasi',
        detail: 'Teknisi memeriksa kerusakan dan mengirim rincian estimasi biaya.',
        status: 'waiting_approval',
    },
    {
        step: '3',
        title: 'Perbaikan Terpantau',
        detail: 'Perbaikan dimulai setelah Anda setuju. Progres & sparepart tercatat transparan.',
        status: 'in_progress',
    },
    {
        step: '4',
        title: 'Nota & Garansi Resmi',
        detail: 'Pembayaran lunas tercatat rapi beserta masa garansi servis.',
        status: 'completed',
    },
];

function CategoryIcon({ slug }: { slug: string }) {
    if (slug.includes('phone') || slug.includes('hp')) return <Smartphone className="size-4" />;
    if (slug.includes('laptop')) return <Laptop className="size-4" />;
    if (slug.includes('tablet')) return <Tablet className="size-4" />;
    if (slug.includes('pc')) return <Monitor className="size-4" />;
    return <Wrench className="size-4" />;
}

export default function Welcome({
    categories = [],
    sampleTicket,
}: {
    categories: CategoryWithCatalogs[];
    sampleTicket?: string | null;
    catalogCount?: number;
}) {
    const { auth } = usePage().props;
    const [ticketInput, setTicketInput] = useState('');
    const [activeCat, setActiveCat] = useState<string>(categories[0]?.slug ?? 'all');

    const selectedCategories =
        activeCat === 'all'
            ? categories
            : categories.filter((c) => c.slug === activeCat);

    const handleTrackSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const code = ticketInput.trim().toUpperCase();
        if (!code) {
            router.get('/track');
            return;
        }
        router.get('/track', { ticket: code });
    };

    return (
        <>
            <Head title="FixTrack — Manajemen Servis & Tracking Perbaikan Gadget" />
            <div className="min-h-screen bg-background text-foreground">
                {/* Header */}
                <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                                <AppLogoIcon className="size-5" />
                            </div>
                            <div className="leading-tight">
                                <span className="block text-base font-semibold tracking-tight">FixTrack</span>
                                <span className="block text-[11px] text-muted-foreground">Servis & Tracking</span>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
                            <Link href="/track" className="transition-colors hover:text-foreground">
                                Lacak Tiket
                            </Link>
                            <a href="#alur" className="transition-colors hover:text-foreground">
                                Cara Kerja
                            </a>
                            <a href="#layanan" className="transition-colors hover:text-foreground">
                                Daftar Layanan
                            </a>
                        </nav>

                        <div className="flex items-center gap-2">
                            {auth?.user ? (
                                <Button asChild size="sm">
                                    <Link href={dashboard()}>Buka Dashboard</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button asChild variant="ghost" size="sm">
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button asChild size="sm">
                                        <Link href={register()}>Daftar</Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Hero */}
                <section className="border-b border-border bg-card">
                    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:items-center">
                        <div className="lg:col-span-7">
                            <h1 className="max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
                                Lacak perbaikan gadget Anda tanpa menebak statusnya.
                            </h1>
                            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                                FixTrack mencatat setiap tahapan servis dari unit masuk, hasil diagnosa, persetujuan estimasi biaya, pemakaian sparepart, hingga nota garansi dalam satu alur transparan.
                            </p>

                            {/* Direct Public Ticket Tracker */}
                            <form
                                onSubmit={handleTrackSubmit}
                                className="mt-8 flex max-w-lg flex-col gap-2.5 rounded-xl border border-border bg-background p-2 sm:flex-row"
                            >
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                    <Input
                                        value={ticketInput}
                                        onChange={(e) => setTicketInput(e.target.value)}
                                        placeholder="Masukkan kode tiket (mis. SRV-20261227-001)"
                                        className="border-0 bg-transparent pl-9 font-mono text-sm shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <Button type="submit" className="shrink-0">
                                    Lacak status
                                </Button>
                            </form>

                            {sampleTicket && (
                                <p className="mt-2.5 text-xs text-muted-foreground">
                                    Coba lacak tiket contoh:{' '}
                                    <Link
                                        href={`/track?ticket=${encodeURIComponent(sampleTicket)}`}
                                        className="font-mono font-medium text-primary underline underline-offset-4 hover:opacity-80"
                                    >
                                        {sampleTicket}
                                    </Link>
                                </p>
                            )}

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <Button asChild size="lg">
                                    <Link href={auth?.user ? dashboard() : register()}>
                                        {auth?.user ? 'Buka Portal Servis' : 'Ajukan Servis Online'}
                                    </Link>
                                </Button>
                                <Button asChild variant="outline" size="lg">
                                    <Link href="/track">Buka Halaman Tracking</Link>
                                </Button>
                            </div>
                        </div>

                        {/* Live Workshop Status Sheet Preview */}
                        <div className="lg:col-span-5">
                            <div className="rounded-2xl border border-border bg-background p-5">
                                <div className="flex items-center justify-between border-b border-border pb-3">
                                    <div>
                                        <p className="font-mono text-xs font-medium text-muted-foreground">
                                            Ringkasan Tiket
                                        </p>
                                        <p className="font-semibold text-foreground">
                                            ASUS ZenBook 14 OLED
                                        </p>
                                    </div>
                                    <StatusBadge status="in_progress" />
                                </div>
                                <div className="mt-4 space-y-3 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Diagnosa awal</span>
                                        <span className="font-medium text-foreground">Slot NVMe Gen 4 siap</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Persetujuan biaya</span>
                                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                                            <CheckCircle2 className="size-3.5" /> Disetujui
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Estimasi biaya</span>
                                        <span className="font-semibold tabular-nums text-foreground">
                                            Rp 750.000
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                                        <span className="inline-flex items-center gap-1">
                                            <ShieldCheck className="size-3.5 text-primary" />
                                            Garansi servis hingga 60 hari
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Clock className="size-3.5" /> Update real-time
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Alur Kerja (Sequence) */}
                <section id="alur" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
                    <div className="max-w-2xl">
                        <h2 className="text-2xl font-semibold tracking-tight">Alur perbaikan yang jelas</h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Tidak ada biaya tersembunyi — pengerjaan hanya dilanjutkan setelah Anda menyetujui hasil diagnosa dan estimasi dari teknisi.
                        </p>
                    </div>
                    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {WORKFLOW_PREVIEW.map((item) => (
                            <div
                                key={item.step}
                                className="rounded-xl border border-border bg-card p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="flex size-7 items-center justify-center rounded-md bg-accent text-xs font-semibold text-primary tabular-nums">
                                        {item.step}
                                    </span>
                                    <StatusBadge status={item.status} />
                                </div>
                                <h3 className="mt-4 text-base font-semibold">{item.title}</h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                    {item.detail}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Katalog Layanan dari Database */}
                <section id="layanan" className="border-t border-border bg-card/60 py-14">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <h2 className="text-2xl font-semibold tracking-tight">
                                    Katalog layanan & tarif dasar
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Daftar jasa standar belum termasuk harga suku cadang pengganti jika diperlukan.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {categories.map((cat) => (
                                    <Button
                                        key={cat.id}
                                        type="button"
                                        size="sm"
                                        variant={activeCat === cat.slug ? 'default' : 'outline'}
                                        onClick={() => setActiveCat(cat.slug)}
                                    >
                                        <CategoryIcon slug={cat.slug} />
                                        {cat.name}
                                    </Button>
                                ))}
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={activeCat === 'all' ? 'default' : 'outline'}
                                    onClick={() => setActiveCat('all')}
                                >
                                    Semua
                                </Button>
                            </div>
                        </div>

                        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {selectedCategories.flatMap((cat) =>
                                cat.service_catalogs.map((service) => (
                                    <div
                                        key={service.id}
                                        className="flex flex-col justify-between rounded-xl border border-border bg-card p-5"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <CategoryIcon slug={cat.slug} />
                                                <span>{cat.name}</span>
                                            </div>
                                            <h3 className="mt-2 font-semibold text-foreground">
                                                {service.name}
                                            </h3>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {service.description ?? 'Penanganan standar oleh teknisi tersertifikasi.'}
                                            </p>
                                        </div>
                                        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-sm">
                                            <span className="font-semibold tabular-nums text-primary">
                                                {formatRupiah(service.base_price)}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                Est. {service.estimated_duration_hours} jam
                                            </span>
                                        </div>
                                    </div>
                                )),
                            )}
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-border bg-card py-8">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:px-6">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground">FixTrack</span>
                            <span>Sistem Informasi Manajemen Servis & Tracking Gadget</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link href="/track" className="hover:text-foreground">
                                Lacak Tiket
                            </Link>
                            <Link href={login()} className="hover:text-foreground">
                                Masuk
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
