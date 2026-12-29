import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { OrderProgressStepper } from '@/components/order-progress-stepper';
import { ServiceTimeline, type TimelineLog } from '@/components/service-timeline';
import { StatusBadge } from '@/components/status-badge';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { APPROVAL_LABELS, formatDateTime, formatRupiah } from '@/lib/format';
import { dashboard, login } from '@/routes';

type TrackedOrder = {
    ticket_code: string;
    device_category: string | null;
    device_brand: string;
    device_model: string;
    problem_description: string;
    diagnosis_notes: string | null;
    estimated_cost: string | null;
    approval_status: string;
    status: string;
    warranty_days: number;
    estimated_completion_at: string | null;
    completed_at: string | null;
    technician_name: string | null;
    created_at: string;
    payment: {
        invoice_number: string;
        status: string;
        total_amount: string;
        paid_at: string | null;
    } | null;
    logs: TimelineLog[];
};

export default function PublicTrackPage({
    ticketQuery,
    order,
    searched,
    sampleTickets = [],
}: {
    ticketQuery: string;
    order: TrackedOrder | null;
    searched: boolean;
    sampleTickets: string[];
}) {
    const { auth } = usePage().props;
    const [ticket, setTicket] = useState(ticketQuery);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/track', { ticket: ticket.trim().toUpperCase() });
    };

    return (
        <>
            <Head title="Cek Status Servis" />
            <div className="bg-dot-grid min-h-screen text-foreground">
                <header className="border-b border-border bg-card/95 backdrop-blur-xs">
                    <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <AppLogoIcon className="size-4.5" />
                            </div>
                            <span className="font-display text-lg font-bold tracking-tight">
                                FixTrack
                            </span>
                        </Link>
                        <div className="flex items-center gap-2">
                            <ThemeToggle />
                            <Button asChild variant="ghost" size="sm">
                                <Link href="/">
                                    <ArrowLeft className="mr-1.5 size-4" />
                                    Beranda
                                </Link>
                            </Button>
                            <Button asChild size="sm">
                                <Link href={auth?.user ? dashboard() : login()}>
                                    {auth?.user ? 'Dashboard' : 'Masuk'}
                                </Link>
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6">
                    <div>
                        <h1 className="font-display text-2xl font-bold tracking-tight">
                            Cek Status Servis
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Masukkan nomor servis pada tanda terima Anda untuk melihat progres terbaru.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="surface-tactile flex items-center gap-2 rounded-xl border border-input bg-card p-1.5 focus-within:border-primary"
                    >
                        <input
                            type="text"
                            value={ticket}
                            onChange={(e) => setTicket(e.target.value)}
                            placeholder="Contoh: SRV-20261227-001"
                            aria-label="Nomor servis"
                            className="h-10 flex-1 bg-transparent px-3 font-mono text-sm font-medium text-foreground placeholder:font-sans placeholder:text-muted-foreground focus:outline-none"
                        />
                        <Button type="submit" className="h-10 px-5 font-semibold">
                            Cek Status
                        </Button>
                    </form>

                    {sampleTickets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-muted-foreground">Contoh nomor servis:</span>
                            {sampleTickets.map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => {
                                        setTicket(code);
                                        router.get('/track', { ticket: code });
                                    }}
                                    className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                                        ticketQuery === code
                                            ? 'border-primary bg-accent text-accent-foreground'
                                            : 'border-border bg-card text-foreground hover:border-primary'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>
                    )}

                    {searched && !order && (
                        <div className="surface-tactile rounded-2xl border border-rose-200 bg-rose-50 px-5 py-6 text-center text-sm font-medium text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200">
                            Nomor servis <span className="font-mono font-bold">{ticketQuery}</span> tidak ditemukan. Pastikan kode yang dimasukkan sudah benar.
                        </div>
                    )}

                    {order && (
                        <div className="space-y-5">
                            {/* Perforated Service Ticket */}
                            <section className="surface-tactile overflow-hidden rounded-2xl border border-border bg-card">
                                <div className="flex flex-wrap items-start justify-between gap-4 px-6 py-5">
                                    <div>
                                        <span className="font-mono text-xs font-semibold text-primary">
                                            {order.ticket_code}
                                        </span>
                                        <h2 className="font-display mt-0.5 text-2xl font-bold tracking-tight">
                                            {order.device_brand} {order.device_model}
                                        </h2>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            {order.device_category ?? '-'} • Masuk {formatDateTime(order.created_at)}
                                        </p>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </div>

                                {/* Punched Perforation Seam */}
                                <div className="relative flex items-center">
                                    <span className="-ml-2.5 size-5 shrink-0 rounded-full border border-border bg-background" />
                                    <div className="w-full border-t border-dashed border-border" />
                                    <span className="-mr-2.5 size-5 shrink-0 rounded-full border border-border bg-background" />
                                </div>

                                <div className="space-y-5 px-6 py-5">
                                    <OrderProgressStepper status={order.status} />

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-xl border border-border bg-background/70 p-4">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Keluhan Kerusakan
                                            </p>
                                            <p className="mt-1 text-sm">{order.problem_description}</p>
                                        </div>
                                        <div className="rounded-xl border border-border bg-background/70 p-4">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Hasil Pengecekan Teknisi
                                            </p>
                                            <p className="mt-1 text-sm">
                                                {order.diagnosis_notes ?? 'Menunggu pengecekan oleh teknisi.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* 3-Cell Divided Info Footer */}
                                <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
                                    <div className="px-5 py-3.5">
                                        <p className="text-xs text-muted-foreground">Teknisi</p>
                                        <p className="font-display mt-0.5 truncate text-sm font-bold">
                                            {order.technician_name?.replace(/\s*\(.*?\)/, '') ?? 'Belum ada teknisi'}
                                        </p>
                                    </div>
                                    <div className="px-5 py-3.5">
                                        <p className="text-xs text-muted-foreground">
                                            {order.payment?.status === 'paid'
                                                ? `Lunas (${order.payment.invoice_number})`
                                                : (APPROVAL_LABELS[order.approval_status] ?? 'Estimasi Biaya')}
                                        </p>
                                        <p className="font-display mt-0.5 truncate text-sm font-bold tabular-nums">
                                            {formatRupiah(order.payment?.total_amount ?? order.estimated_cost)}
                                        </p>
                                    </div>
                                    <div className="px-5 py-3.5">
                                        <p className="text-xs text-muted-foreground">Garansi</p>
                                        <p className="font-display mt-0.5 text-sm font-bold tabular-nums">
                                            {order.warranty_days} hari
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section className="surface-tactile rounded-2xl border border-border bg-card p-6">
                                <h2 className="font-display mb-5 text-base font-bold">Riwayat Pengerjaan</h2>
                                <ServiceTimeline logs={order.logs} />
                            </section>
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}
