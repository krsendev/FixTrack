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
    { key: 'pending', label: 'Antrean', icon: Inbox },
    { key: 'diagnosing', label: 'Diagnosa', icon: Stethoscope },
    { key: 'waiting_approval', label: 'Approval', icon: ClipboardCheck },
    { key: 'in_progress', label: 'Perbaikan', icon: Wrench },
    { key: 'ready_for_pickup', label: 'Siap', icon: PackageCheck },
    { key: 'completed', label: 'Selesai', icon: ShieldCheck },
] as const;

export function OrderProgressStepper({ status }: { status: string }) {
    if (status === 'cancelled') {
        return (
            <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                <XCircle className="size-5 shrink-0" />
                <span>Tiket dibatalkan</span>
            </div>
        );
    }

    const activeIndex = Math.max(
        0,
        STEPS.findIndex((step) => step.key === status),
    );

    const progressPercent = (activeIndex / (STEPS.length - 1)) * 100;

    return (
        <div className="overflow-x-auto pb-1">
            <div className="relative min-w-[480px]">
                {/* Track line */}
                <div
                    aria-hidden
                    className="absolute top-5 right-8 left-8 h-0.5 bg-border"
                />
                <div
                    aria-hidden
                    className="absolute top-5 left-8 h-0.5 bg-primary transition-all duration-300"
                    style={{ width: `calc(${progressPercent}% - ${progressPercent * 0.64}px)` }}
                />

                <ol className="relative z-10 flex items-start justify-between">
                    {STEPS.map((step, index) => {
                        const Icon = step.icon;
                        const isCompleted = index < activeIndex || status === 'completed';
                        const isCurrent = index === activeIndex && status !== 'completed';

                        return (
                            <li
                                key={step.key}
                                className="flex w-16 flex-col items-center text-center"
                            >
                                <span
                                    className={`flex size-10 items-center justify-center rounded-full border-2 transition-colors ${
                                        isCompleted
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : isCurrent
                                              ? 'border-primary bg-accent text-primary ring-4 ring-primary/15'
                                              : 'border-border bg-card text-muted-foreground'
                                    }`}
                                >
                                    <Icon className="size-4.5" />
                                </span>
                                <span
                                    className={`mt-2 text-xs font-medium ${
                                        isCurrent || isCompleted
                                            ? 'text-foreground'
                                            : 'text-muted-foreground'
                                    }`}
                                >
                                    {step.label}
                                </span>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
}
