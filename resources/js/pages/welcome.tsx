import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Clock,
    Laptop,
    Monitor,
    Smartphone,
    Tablet,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { StatusBadge } from '@/components/status-badge';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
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

type FeaturedOrder = {
    ticket_code: string;
    device_name: string;
    status: string;
    technician_name: string;
    estimated_cost: string | null;
    warranty_days: number;
};

const INTERACTIVE_STAGES = [
    {
        key: 'pending',
        label: 'Menunggu',
        note: 'Perangkat sudah diterima, menunggu giliran dicek',
    },
    {
        key: 'diagnosing',
        label: 'Pengecekan',
        note: 'Teknisi sedang mengecek kerusakan perangkat',
    },
    {
        key: 'waiting_approval',
        label: 'Konfirmasi',
        note: 'Menunggu persetujuan estimasi biaya dari pelanggan',
    },
    {
        key: 'in_progress',
        label: 'Diperbaiki',
        note: 'Perangkat sedang dalam proses perbaikan',
    },
    {
        key: 'ready_for_pickup',
        label: 'Siap Diambil',
        note: 'Perbaikan selesai, perangkat siap diambil',
    },
    {
        key: 'completed',
        label: 'Selesai',
        note: 'Perangkat sudah diambil dan garansi aktif',
    },
] as const;

function CategoryIcon({ slug, className = 'size-5' }: { slug: string; className?: string }) {
    if (slug.includes('phone') || slug.includes('hp')) return <Smartphone className={className} />;
    if (slug.includes('laptop')) return <Laptop className={className} />;
    if (slug.includes('tablet')) return <Tablet className={className} />;
    if (slug.includes('pc')) return <Monitor className={className} />;
    return <Wrench className={className} />;
}

export default function Welcome({
    categories = [],
    sampleTicket,
    sampleTickets = [],
    featuredOrder,
}: {
    categories: CategoryWithCatalogs[];
    sampleTicket?: string | null;
    sampleTickets?: string[];
    featuredOrder?: FeaturedOrder | null;
    catalogCount?: number;
}) {
    const { auth } = usePage().props;
    const [ticketInput, setTicketInput] = useState(sampleTicket ?? '');
    const [activeCatSlug, setActiveCatSlug] = useState<string | null>(categories[0]?.slug ?? null);

    const initialStageIndex = Math.max(
        0,
        INTERACTIVE_STAGES.findIndex((s) => s.key === (featuredOrder?.status ?? 'in_progress')),
    );
    const [previewStageIdx, setPreviewStageIdx] = useState(
        initialStageIndex >= 0 ? initialStageIndex : 3,
    );

    const activeStage = INTERACTIVE_STAGES[previewStageIdx] ?? INTERACTIVE_STAGES[3];
    const selectedCategory = categories.find((c) => c.slug === activeCatSlug) ?? categories[0];

    const quickTickets =
        sampleTickets.length > 0
            ? sampleTickets
            : sampleTicket
              ? [sampleTicket]
              : [];

    const cleanTechName = (featuredOrder?.technician_name ?? 'Budi Santoso').replace(
        /\s*\(.*?\)/,
        '',
    );

    const handleTrackSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const code = ticketInput.trim().toUpperCase();
        router.get('/track', code ? { ticket: code } : {});
    };

    return (
        <>
            <Head title="FixTrack | Servis HP, Laptop & Komputer" />
            <div className="bg-dot-grid min-h-screen text-foreground">
                {/* Top Navigation Bar */}
                <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-xs">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-2xs">
                                <AppLogoIcon className="size-4.5" />
                            </span>
                            <span className="font-display text-lg font-bold tracking-tight">
                                FixTrack
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
                            <Link href="/track" className="transition-colors hover:text-foreground">
                                Cek Servis
                            </Link>
                            <a href="#harga" className="transition-colors hover:text-foreground">
                                Daftar Harga
                            </a>
                            {!auth?.user && (
                                <Link href={login()} className="transition-colors hover:text-foreground">
                                    Masuk
                                </Link>
                            )}
                        </nav>

                        <div className="flex items-center gap-2">
                            <ThemeToggle />
                            {auth?.user ? (
                                <Button asChild size="sm" className="font-semibold">
                                    <Link href={dashboard()}>Dashboard</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button asChild variant="ghost" size="sm" className="md:hidden">
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button asChild size="sm" className="px-4 font-semibold shadow-2xs">
                                        <Link href={register()}>Ajukan Servis</Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Hero Viewport */}
                <main className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 md:pt-14">
                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        {/* Left Column: Natural Headline + Ticket Input */}
                        <div className="lg:col-span-6">
                            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[50px] lg:leading-[1.08]">
                                Cek status servis HP &amp; laptop Anda.
                            </h1>
                            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
                                Masukkan nomor servis untuk melihat tahap pengerjaan, estimasi biaya, dan masa garansi.
                            </p>

                            <form
                                onSubmit={handleTrackSubmit}
                                className="surface-tactile mt-7 flex max-w-lg items-center gap-2 rounded-xl border border-input bg-card p-1.5 transition-colors focus-within:border-primary"
                            >
                                <input
                                    type="text"
                                    value={ticketInput}
                                    onChange={(e) => setTicketInput(e.target.value)}
                                    placeholder="Contoh: SRV-20261227-001"
                                    aria-label="Nomor servis"
                                    className="h-10 flex-1 bg-transparent px-3 font-mono text-sm font-medium text-foreground placeholder:font-sans placeholder:text-muted-foreground focus:outline-none"
                                />
                                <Button type="submit" className="h-10 px-5 font-semibold">
                                    Cek Status
                                </Button>
                            </form>

                            {quickTickets.length > 0 && (
                                <div className="mt-4">
                                    <p className="text-xs text-muted-foreground">Contoh nomor servis:</p>
                                    <div className="mt-1.5 flex flex-wrap gap-2">
                                        {quickTickets.map((code) => (
                                            <button
                                                key={code}
                                                type="button"
                                                onClick={() => router.get('/track', { ticket: code })}
                                                className="cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-accent hover:text-accent-foreground"
                                            >
                                                {code}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Perforated Service Ticket Card */}
                        <div className="lg:col-span-6">
                            <div className="surface-tactile relative overflow-hidden rounded-2xl border border-border bg-card">
                                {/* Ticket Top Header */}
                                <div className="flex items-center justify-between gap-3 px-6 py-4">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <span>Nomor Servis</span>
                                            {featuredOrder?.ticket_code ? (
                                                <Link
                                                    href={`/track?ticket=${encodeURIComponent(featuredOrder.ticket_code)}`}
                                                    className="font-mono font-semibold text-primary hover:underline"
                                                >
                                                    {featuredOrder.ticket_code}
                                                </Link>
                                            ) : (
                                                <span className="font-mono font-semibold text-primary">
                                                    SRV-20261227-001
                                                </span>
                                            )}
                                        </div>
                                        <p className="font-display mt-0.5 truncate text-base font-bold text-foreground">
                                            {featuredOrder?.device_name ?? 'ASUS ZenBook 14 OLED'}
                                        </p>
                                    </div>
                                    <StatusBadge status={activeStage.key} />
                                </div>

                                {/* Physical Punched Ticket Perforation Seam */}
                                <div className="relative flex items-center">
                                    <span
                                        aria-hidden
                                        className="-ml-2.5 size-5 shrink-0 rounded-full border border-border bg-background"
                                    />
                                    <div className="w-full border-t border-dashed border-border" />
                                    <span
                                        aria-hidden
                                        className="-mr-2.5 size-5 shrink-0 rounded-full border border-border bg-background"
                                    />
                                </div>

                                {/* Hardware Flat-lay Photo + Interactive 6-Segment Progress Bar */}
                                <div className="space-y-4 px-6 pt-4 pb-5">
                                    <div className="overflow-hidden rounded-xl border border-border bg-muted">
                                        <img
                                            src="/images/bench-flatlay.jpg"
                                            alt="Meja kerja servis laptop dan smartphone FixTrack"
                                            className="aspect-[16/7.5] w-full object-cover"
                                        />
                                    </div>

                                    <div>
                                        <div
                                            className="grid grid-cols-6 gap-1.5"
                                            role="tablist"
                                            aria-label="Tahapan servis"
                                        >
                                            {INTERACTIVE_STAGES.map((stage, idx) => {
                                                const lit = idx <= previewStageIdx;
                                                const doneTone = previewStageIdx >= 4;
                                                return (
                                                    <button
                                                        key={stage.key}
                                                        type="button"
                                                        role="tab"
                                                        aria-selected={idx === previewStageIdx}
                                                        title={`Lihat tahap: ${stage.label}`}
                                                        onClick={() => setPreviewStageIdx(idx)}
                                                        className={`h-2.5 cursor-pointer rounded-full transition-all ${
                                                            lit
                                                                ? doneTone
                                                                    ? 'bg-emerald-500'
                                                                    : 'bg-primary'
                                                                : 'bg-secondary hover:bg-input'
                                                        }`}
                                                    />
                                                );
                                            })}
                                        </div>
                                        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                                            <span className="font-medium text-foreground">
                                                {activeStage.note}
                                            </span>
                                            <span className="shrink-0 text-muted-foreground tabular-nums">
                                                Tahap {previewStageIdx + 1} dari 6
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Divided 3-Cell Bottom Info Strip */}
                                <div className="grid grid-cols-3 divide-x divide-border border-t border-border bg-card">
                                    <div className="px-5 py-3.5">
                                        <p className="text-xs text-muted-foreground">Teknisi</p>
                                        <p className="font-display mt-0.5 truncate text-sm font-bold">
                                            {cleanTechName}
                                        </p>
                                    </div>
                                    <div className="px-5 py-3.5">
                                        <p className="text-xs text-muted-foreground">Estimasi Biaya</p>
                                        <p className="font-display mt-0.5 truncate text-sm font-bold tabular-nums">
                                            {formatRupiah(featuredOrder?.estimated_cost ?? 750000)}
                                        </p>
                                    </div>
                                    <div className="px-5 py-3.5">
                                        <p className="text-xs text-muted-foreground">Garansi</p>
                                        <p className="font-display mt-0.5 text-sm font-bold tabular-nums">
                                            {featuredOrder?.warranty_days ?? 60} hari
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Modular Category & Price List Tiles */}
                    <section id="harga" className="mt-16">
                        <div className="mb-5">
                            <h2 className="font-display text-xl font-bold tracking-tight">
                                Daftar Harga Servis
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Pilih jenis perangkat untuk melihat rincian layanan dan estimasi pengerjaan.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {categories.map((cat) => {
                                const prices = cat.service_catalogs.map((s) => Number(s.base_price));
                                const hours = cat.service_catalogs.map((s) => s.estimated_duration_hours);
                                const minPrice = prices.length ? Math.min(...prices) : null;
                                const minHours = hours.length ? Math.min(...hours) : null;
                                const maxHours = hours.length ? Math.max(...hours) : null;
                                const isSelected = selectedCategory?.id === cat.id;

                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setActiveCatSlug(cat.slug)}
                                        className={`surface-tactile flex cursor-pointer flex-col justify-between rounded-2xl border bg-card p-5 text-left transition-all ${
                                            isSelected
                                                ? 'border-primary ring-2 ring-primary/15'
                                                : 'border-border hover:border-input'
                                        }`}
                                    >
                                        <span
                                            className={`flex size-10 items-center justify-center rounded-xl border ${
                                                isSelected
                                                    ? 'border-primary/30 bg-accent text-primary'
                                                    : 'border-border bg-background text-muted-foreground'
                                            }`}
                                        >
                                            <CategoryIcon slug={cat.slug} className="size-5" />
                                        </span>

                                        <div className="mt-5">
                                            <p className="text-sm font-semibold text-foreground">
                                                {cat.name}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Mulai dari
                                            </p>
                                            <div className="mt-0.5 flex items-baseline justify-between gap-2">
                                                <span className="font-display text-lg font-bold tabular-nums text-foreground">
                                                    {minPrice !== null ? formatRupiah(minPrice) : '—'}
                                                </span>
                                                {minHours !== null && (
                                                    <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                                                        {minHours === maxHours
                                                            ? `${minHours} jam`
                                                            : `${minHours}–${maxHours} jam`}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Selected Category Service Breakdown */}
                        {selectedCategory && selectedCategory.service_catalogs.length > 0 && (
                            <div className="surface-tactile mt-4 rounded-2xl border border-border bg-card p-5">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="font-display text-base font-bold">
                                        Layanan Servis {selectedCategory.name}
                                    </h3>
                                    <span className="text-xs text-muted-foreground">
                                        Biaya jasa belum termasuk harga sparepart
                                    </span>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {selectedCategory.service_catalogs.map((service) => (
                                        <div
                                            key={service.id}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-4 py-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-foreground">
                                                    {service.name}
                                                </p>
                                                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                                                    <Clock className="size-3" />
                                                    Estimasi {service.estimated_duration_hours} jam
                                                </p>
                                            </div>
                                            <span className="text-sm font-semibold whitespace-nowrap tabular-nums text-primary">
                                                {formatRupiah(service.base_price)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>
                </main>

                <footer className="border-t border-border bg-card py-5">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 text-xs text-muted-foreground sm:px-6">
                        <span className="font-display font-bold text-foreground">FixTrack</span>
                        <div className="flex items-center gap-5">
                            <Link href="/track" className="hover:text-foreground">
                                Cek Servis
                            </Link>
                            <a href="#harga" className="hover:text-foreground">
                                Daftar Harga
                            </a>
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
