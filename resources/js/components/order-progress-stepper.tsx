import {
    ClipboardCheck,
    Inbox,
    PackageCheck,
    ShieldCheck,
    Stethoscope,
    Wrench,
    XCircle,
} from 'lucide-react';

const STEPS = [
    { key: 'pending', label: 'Menunggu', icon: Inbox },
    { key: 'diagnosing', label: 'Pengecekan', icon: Stethoscope },
    { key: 'waiting_approval', label: 'Konfirmasi', icon: ClipboardCheck },
    { key: 'in_progress', label: 'Diperbaiki', icon: Wrench },
    { key: 'ready_for_pickup', label: 'Siap Diambil', icon: PackageCheck },
    { key: 'completed', label: 'Selesai', icon: ShieldCheck },
] as const;

export function OrderProgressStepper({ status }: { status: string }) {
    if (status === 'cancelled') {
        return (
            <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200">
                <XCircle className="size-4.5 shrink-0" />
                <span>Servis ini telah dibatalkan</span>
            </div>
        );
    }

    const activeIndex = Math.max(
        0,
        STEPS.findIndex((step) => step.key === status),
    );

    const isDoneStyle = status === 'completed' || status === 'ready_for_pickup';

    return (
        <div className="space-y-3">
            {/* 6-Segment Progress Bar */}
            <div
                className="grid grid-cols-6 gap-1.5"
                role="progressbar"
                aria-valuenow={activeIndex + 1}
                aria-valuemin={1}
                aria-valuemax={6}
            >
                {STEPS.map((step, idx) => {
                    const lit = idx <= activeIndex;
                    return (
                        <div
                            key={step.key}
                            className={`h-2.5 rounded-full transition-colors ${
                                lit
                                    ? isDoneStyle
                                        ? 'bg-emerald-500'
                                        : 'bg-primary'
                                    : 'bg-muted'
                            }`}
                        />
                    );
                })}
            </div>

            {/* Stage Labels + Icons */}
            <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const isCompleted = idx < activeIndex || status === 'completed';
                    const isCurrent = idx === activeIndex && status !== 'completed';

                    return (
                        <li
                            key={step.key}
                            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                                isCurrent
                                    ? 'border-primary/40 bg-accent font-semibold text-accent-foreground'
                                    : isCompleted
                                      ? 'border-border bg-card font-medium text-foreground'
                                      : 'border-transparent bg-muted/50 text-muted-foreground'
                            }`}
                        >
                            <Icon
                                className={`size-3.5 shrink-0 ${
                                    isCurrent
                                        ? 'text-primary'
                                        : isCompleted
                                          ? isDoneStyle
                                              ? 'text-emerald-600 dark:text-emerald-400'
                                              : 'text-primary'
                                          : 'text-muted-foreground'
                                }`}
                            />
                            <span className="truncate">{step.label}</span>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
