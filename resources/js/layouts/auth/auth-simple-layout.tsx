import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { StatusBadge } from '@/components/status-badge';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh bg-card lg:grid-cols-12">
            {/* Left: Form Column */}
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5">
                <Link
                    href={home()}
                    className="inline-flex w-fit items-center gap-2.5 text-foreground"
                >
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-2xs">
                        <AppLogoIcon className="size-4.5" />
                    </div>
                    <span className="font-display text-lg font-bold tracking-tight">FixTrack</span>
                </Link>

                <div className="mx-auto my-8 w-full max-w-sm">
                    <div className="mb-6">
                        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                            {title}
                        </h1>
                        {description && (
                            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                        )}
                    </div>
                    {children}
                </div>

                <Link
                    href={home()}
                    className="w-fit font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                    ← Beranda &amp; Tracking
                </Link>
            </div>

            {/* Right: Tactile Industrial Ticket Panel */}
            <div className="bg-dot-grid hidden items-center justify-center border-l border-border p-10 lg:col-span-7 lg:flex">
                <div className="surface-tactile w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card">
                    <div className="flex items-center justify-between px-6 py-4">
                        <span className="font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">
                            FixTrack · Meja Servis
                        </span>
                        <StatusBadge status="in_progress" />
                    </div>

                    <div className="relative flex items-center">
                        <span className="-ml-2.5 size-5 shrink-0 rounded-full border border-border bg-background" />
                        <div className="w-full border-t border-dashed border-border" />
                        <span className="-mr-2.5 size-5 shrink-0 rounded-full border border-border bg-background" />
                    </div>

                    <div className="space-y-4 px-6 pt-4 pb-5">
                        <div className="overflow-hidden rounded-xl border border-border bg-muted">
                            <img
                                src="/images/bench-flatlay.jpg"
                                alt="Meja servis perangkat elektronik FixTrack"
                                className="aspect-[16/9] w-full object-cover"
                            />
                        </div>
                        <div className="grid grid-cols-6 gap-1.5">
                            <span className="h-2 rounded-full bg-primary" />
                            <span className="h-2 rounded-full bg-primary" />
                            <span className="h-2 rounded-full bg-primary" />
                            <span className="h-2 rounded-full bg-primary" />
                            <span className="h-2 rounded-full bg-secondary" />
                            <span className="h-2 rounded-full bg-secondary" />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 divide-x divide-border border-t border-border text-xs">
                        <div className="px-5 py-3">
                            <span className="text-muted-foreground">Diagnosa</span>
                            <p className="font-display mt-0.5 font-bold text-foreground">Transparan</p>
                        </div>
                        <div className="px-5 py-3">
                            <span className="text-muted-foreground">Stok Part</span>
                            <p className="font-display mt-0.5 font-bold text-foreground">Terkunci</p>
                        </div>
                        <div className="px-5 py-3">
                            <span className="text-muted-foreground">Garansi</span>
                            <p className="font-display mt-0.5 font-bold text-foreground">Tercatat</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
