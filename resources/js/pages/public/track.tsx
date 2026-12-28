import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Search, ShieldCheck, Wrench } from 'lucide-react';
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
            <Head title="Lacak Status Servis" />
            <div className="min-h-screen bg-background text-foreground">
                <header className="border-b border-border bg-card">
                    <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <AppLogoIcon className="size-5" />
                            </div>
                            <span className="font-semibold tracking-tight">FixTrack</span>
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

                <main className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                            Lacak status tiket servis
                        </h1>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                            Masukkan kode tiket yang tertera pada tanda terima atau portal pelanggan Anda.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3 sm:flex-row"
                    >
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                            <Input
                                value={ticket}
                                onChange={(e) => setTicket(e.target.value)}
                                placeholder="Contoh: SRV-20261227-001"
                                className="pl-9 font-mono"
                            />
                        </div>
                        <Button type="submit">Cari tiket</Button>
                    </form>

                    {sampleTickets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span>Tiket contoh:</span>
                            {sampleTickets.map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => {
                                        setTicket(code);
                                        router.get('/track', { ticket: code });
                                    }}
                                    className="rounded-md border border-border bg-card px-2 py-1 font-mono font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                                >
                                    {code}
                                </button>
                            ))}
                        </div>
                    )}

                    {searched && !order && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900 dark:bg-rose-950/30">
                            <p className="font-semibold text-rose-800 dark:text-rose-200">
                                Kode tiket <span className="font-mono">{ticketQuery}</span> tidak ditemukan.
                            </p>
                            <p className="mt-1 text-sm text-rose-700/90 dark:text-rose-300">
                                Periksa kembali penulisan kode tiket Anda atau hubungi admin klinik servis.
                            </p>
                        </div>
                    )}

                    {order && (
                        <div className="space-y-6">
                            <section className="rounded-2xl border border-border bg-card p-6">
                                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                                    <div>
                                        <p className="font-mono text-sm font-medium text-primary">
                                            {order.ticket_code}
                                        </p>
                                        <h2 className="mt-1 text-xl font-semibold">
                                            {order.device_brand} {order.device_model}
                                        </h2>
                                        <p className="text-sm text-muted-foreground">
                                            {order.device_category ?? '-'} · Masuk {formatDateTime(order.created_at)}
                                        </p>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </div>

                                <div className="mt-6">
                                    <OrderProgressStepper status={order.status} />
                                </div>

                                <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Teknisi Penanggung Jawab</p>
                                        <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                                            <Wrench className="size-3.5 text-primary" />
                                            {order.technician_name ?? 'Menunggu penugasan'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Estimasi Biaya</p>
                                        <p className="mt-1 text-sm font-semibold tabular-nums">
                                            {formatRupiah(order.estimated_cost)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Status Persetujuan</p>
                                        <p className="mt-1 text-sm font-medium">
                                            {APPROVAL_LABELS[order.approval_status] ?? order.approval_status}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Garansi Servis</p>
                                        <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                                            <ShieldCheck className="size-3.5 text-primary" />
                                            {order.warranty_days} hari
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-xl bg-muted/60 p-4">
                                        <p className="text-xs font-medium text-muted-foreground">Keluhan Awal</p>
                                        <p className="mt-1 text-sm leading-relaxed">{order.problem_description}</p>
                                    </div>
                                    <div className="rounded-xl bg-muted/60 p-4">
                                        <p className="text-xs font-medium text-muted-foreground">Hasil Diagnosa</p>
                                        <p className="mt-1 text-sm leading-relaxed">
                                            {order.diagnosis_notes ?? 'Menunggu hasil pemeriksaan teknisi.'}
                                        </p>
                                    </div>
                                </div>

                                {order.payment && (
                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                                        <span>
                                            Invoice <strong className="font-mono">{order.payment.invoice_number}</strong> — Lunas pada {formatDateTime(order.payment.paid_at)}
                                        </span>
                                        <strong className="tabular-nums">{formatRupiah(order.payment.total_amount)}</strong>
                                    </div>
                                )}
                            </section>

                            <section className="rounded-2xl border border-border bg-card p-6">
                                <h3 className="mb-5 text-base font-semibold">Riwayat Progres Servis</h3>
                                <ServiceTimeline logs={order.logs} />
                            </section>
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}
