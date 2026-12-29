import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Search, ShieldCheck, Wallet, Wrench } from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { OrderProgressStepper } from '@/components/order-progress-stepper';
import { ServiceTimeline, type TimelineLog } from '@/components/service-timeline';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
            <Head title="Lacak Tiket" />
            <div className="min-h-screen bg-background text-foreground">
                <header className="border-b border-border bg-card">
                    <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <AppLogoIcon className="size-4.5" />
                            </div>
                            <span className="text-[15px] font-semibold tracking-tight">FixTrack</span>
                        </Link>
                        <div className="flex items-center gap-2">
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
                    <form
                        onSubmit={handleSubmit}
                        className="flex gap-2 rounded-xl border border-border bg-card p-2"
                    >
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                            <Input
                                value={ticket}
                                onChange={(e) => setTicket(e.target.value)}
                                placeholder="Kode tiket (SRV-...)"
                                className="border-0 bg-transparent pl-9 font-mono text-sm shadow-none focus-visible:ring-0"
                            />
                        </div>
                        <Button type="submit">Lacak</Button>
                    </form>

                    {sampleTickets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            {sampleTickets.map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => {
                                        setTicket(code);
                                        router.get('/track', { ticket: code });
                                    }}
                                    className={`rounded-full border px-2.5 py-1 font-mono font-medium transition-colors ${
                                        ticketQuery === code
                                            ? 'border-primary bg-accent text-primary'
                                            : 'border-border bg-card text-muted-foreground hover:border-primary hover:text-primary'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>
                    )}

                    {searched && !order && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-center text-sm text-rose-700">
                            Tiket <span className="font-mono font-semibold">{ticketQuery}</span> tidak ditemukan.
                        </div>
                    )}

                    {order && (
                        <div className="space-y-5">
                            <section className="rounded-xl border border-border bg-card p-6">
                                <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
                                    <div>
                                        <span className="font-mono text-xs font-semibold text-primary">
                                            {order.ticket_code}
                                        </span>
                                        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight">
                                            {order.device_brand} {order.device_model}
                                        </h1>
                                        <p className="text-xs text-muted-foreground">
                                            {order.device_category ?? '-'} · {formatDateTime(order.created_at)}
                                        </p>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </div>

                                <div className="border-y border-border py-6">
                                    <OrderProgressStepper status={order.status} />
                                </div>

                                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                                    <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3.5">
                                        <Wrench className="size-4.5 text-primary" />
                                        <div>
                                            <p className="text-[11px] text-muted-foreground">Teknisi</p>
                                            <p className="text-sm font-medium">{order.technician_name ?? 'Menunggu'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3.5">
                                        <Wallet className="size-4.5 text-primary" />
                                        <div>
                                            <p className="text-[11px] text-muted-foreground">
                                                {APPROVAL_LABELS[order.approval_status] ?? 'Estimasi'}
                                            </p>
                                            <p className="text-sm font-semibold tabular-nums">
                                                {formatRupiah(order.payment?.total_amount ?? order.estimated_cost)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3.5">
                                        <ShieldCheck className="size-4.5 text-primary" />
                                        <div>
                                            <p className="text-[11px] text-muted-foreground">Garansi</p>
                                            <p className="text-sm font-medium tabular-nums">{order.warranty_days} hari</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                    <div className="rounded-lg border border-border p-3.5">
                                        <p className="text-[11px] font-medium text-muted-foreground">Keluhan</p>
                                        <p className="mt-1 text-sm">{order.problem_description}</p>
                                    </div>
                                    <div className="rounded-lg border border-border p-3.5">
                                        <p className="text-[11px] font-medium text-muted-foreground">Diagnosa</p>
                                        <p className="mt-1 text-sm">{order.diagnosis_notes ?? 'Menunggu pemeriksaan.'}</p>
                                    </div>
                                </div>
                            </section>

                            <section className="rounded-xl border border-border bg-card p-6">
                                <h2 className="mb-5 text-sm font-semibold">Riwayat Progres</h2>
                                <ServiceTimeline logs={order.logs} />
                            </section>
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}
