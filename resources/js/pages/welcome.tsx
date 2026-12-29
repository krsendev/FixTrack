import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ClipboardCheck,
    Clock,
    Inbox,
    Laptop,
    Monitor,
    PackageCheck,
    Search,
    ShieldCheck,
    Smartphone,
    Stethoscope,
    Tablet,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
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

const PIPELINE = [
    { label: 'Antrean', icon: Inbox },
    { label: 'Diagnosa', icon: Stethoscope },
    { label: 'Approval', icon: ClipboardCheck },
    { label: 'Perbaikan', icon: Wrench },
    { label: 'Siap', icon: PackageCheck },
    { label: 'Garansi', icon: ShieldCheck },
];

function CategoryIcon({ slug, className = 'size-4' }: { slug: string; className?: string }) {
    if (slug.includes('phone') || slug.includes('hp')) return <Smartphone className={className} />;
    if (slug.includes('laptop')) return <Laptop className={className} />;
    if (slug.includes('tablet')) return <Tablet className={className} />;
    if (slug.includes('pc')) return <Monitor className={className} />;
    return <Wrench className={className} />;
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
        router.get('/track', code ? { ticket: code } : {});
    };

    return (
        <>
            <Head title="FixTrack — Tracking Servis Gadget" />
            <div className="min-h-screen bg-background text-foreground">
                {/* Navbar */}
                <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <AppLogoIcon className="size-4.5" />
                            </div>
                            <span className="text-[15px] font-semibold tracking-tight">FixTrack</span>
                        </Link>

                        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
                            <Link href="/track" className="hover:text-foreground">
                                Tracking
                            </Link>
                            <a href="#layanan" className="hover:text-foreground">
                                Layanan
                            </a>
                        </nav>

                        <div className="flex items-center gap-2">
                            {auth?.user ? (
                                <Button asChild size="sm">
                                    <Link href={dashboard()}>Dashboard</Link>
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

                {/* Hero — Visual First, Tight Copy */}
                <section className="border-b border-border bg-card">
                    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:items-center">
                        <div className="lg:col-span-5">
                            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.08]">
                                Cek status servis gadget.
                            </h1>

                            <form
                                onSubmit={handleTrackSubmit}
                                className="mt-7 flex gap-2 rounded-xl border border-border bg-background p-1.5"
                            >
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                    <Input
                                        value={ticketInput}
                                        onChange={(e) => setTicketInput(e.target.value)}
                                        placeholder="SRV-20261227-001"
                                        className="border-0 bg-transparent pl-9 font-mono text-sm shadow-none focus-visible:ring-0"
                                    />
                                </div>
                                <Button type="submit" className="shrink-0">
                                    Lacak
                                </Button>
                            </form>

                            {sampleTicket && (
                                <button
                                    type="button"
                                    onClick={() => router.get('/track', { ticket: sampleTicket })}
                                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                                >
                                    <span>Contoh:</span>
                                    <span className="font-mono font-semibold text-foreground">{sampleTicket}</span>
                                </button>
                            )}

                            <div className="mt-7 flex flex-wrap gap-2.5">
                                <Button asChild size="lg">
                                    <Link href={auth?.user ? dashboard() : register()}>
                                        {auth?.user ? 'Buka Dashboard' : 'Ajukan Servis'}
                                    </Link>
                                </Button>
                                <Button asChild variant="outline" size="lg">
                                    <a href="#layanan">Tarif Jasa</a>
                                </Button>
                            </div>
                        </div>

                        <div className="lg:col-span-7">
                            <div className="overflow-hidden rounded-2xl border border-border bg-muted">
                                <img
                                    src="/images/hero-repair.jpg"
                                    alt="Laptop, smartphone, dan obeng presisi di meja servis FixTrack"
                                    className="aspect-[16/9] w-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Visual 6-Stage Pipeline Strip */}
                <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                        {PIPELINE.map(({ label, icon: Icon }, idx) => (
                            <div
                                key={label}
                                className="flex flex-col items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-4 text-center"
                            >
                                <div className="relative flex size-10 items-center justify-center rounded-full bg-accent text-primary">
                                    <Icon className="size-4.5" />
                                    <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background tabular-nums">
                                        {idx + 1}
                                    </span>
                                </div>
                                <span className="text-xs font-medium text-foreground">{label}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Katalog Layanan — Clean Visual Cards */}
                <section id="layanan" className="mx-auto max-w-6xl px-4 pt-2 pb-16 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h2 className="text-xl font-semibold tracking-tight">Tarif Jasa</h2>
                        <div className="flex flex-wrap gap-1.5">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setActiveCat(cat.slug)}
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                        activeCat === cat.slug
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-border bg-card text-foreground hover:border-primary/50'
                                    }`}
                                >
                                    <CategoryIcon slug={cat.slug} className="size-3.5" />
                                    {cat.name}
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={() => setActiveCat('all')}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                    activeCat === 'all'
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-border bg-card text-foreground hover:border-primary/50'
                                }`}
                            >
                                Semua
                            </button>
                        </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {selectedCategories.flatMap((cat) =>
                            cat.service_catalogs.map((service) => (
                                <div
                                    key={service.id}
                                    className="flex items-start gap-3.5 rounded-xl border border-border bg-card p-4"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                                        <CategoryIcon slug={cat.slug} className="size-5" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium text-foreground">
                                            {service.name}
                                        </p>
                                        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                                            <span className="text-sm font-semibold tabular-nums text-primary">
                                                {formatRupiah(service.base_price)}
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-muted-foreground tabular-nums">
                                                <Clock className="size-3" />
                                                {service.estimated_duration_hours}j
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )),
                        )}
                    </div>
                </section>

                {/* Minimal Footer */}
                <footer className="border-t border-border bg-card py-6">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 text-xs text-muted-foreground sm:px-6">
                        <span className="font-semibold text-foreground">FixTrack</span>
                        <div className="flex items-center gap-4">
                            <Link href="/track" className="hover:text-foreground">Tracking</Link>
                            <Link href={login()} className="hover:text-foreground">Masuk</Link>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
