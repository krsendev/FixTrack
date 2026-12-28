import { Check, XCircle } from 'lucide-react';

const STEPS = [
    { key: 'pending', label: 'Antrean' },
    { key: 'diagnosing', label: 'Diagnosa' },
    { key: 'waiting_approval', label: 'Persetujuan' },
    { key: 'in_progress', label: 'Perbaikan' },
    { key: 'ready_for_pickup', label: 'Siap Diambil' },
    { key: 'completed', label: 'Selesai' },
] as const;

export function OrderProgressStepper({ status }: { status: string }) {
    if (status === 'cancelled') {
        return (
            <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                <XCircle className="size-5 shrink-0" />
                <div>
                    <p className="font-semibold">Tiket servis dibatalkan</p>
                    <p className="text-xs opacity-90">
                        Perbaikan dihentikan atau estimasi biaya tidak disetujui.
                    </p>
                </div>
            </div>
        );
    }

    const activeIndex = Math.max(
        0,
        STEPS.findIndex((step) => step.key === status),
    );

    return (
        <div className="overflow-x-auto pb-1">
            <ol className="flex min-w-[540px] items-start justify-between">
                {STEPS.map((step, index) => {
                    const isCompleted = index < activeIndex || status === 'completed';
                    const isCurrent = index === activeIndex && status !== 'completed';

                    return (
                        <li
                            key={step.key}
                            className="relative flex flex-1 flex-col items-center text-center"
                        >
                            {index !== 0 && (
                                <span
                                    aria-hidden
                                    className={`absolute top-4 right-1/2 left-[-50%] h-0.5 ${
                                        index <= activeIndex ? 'bg-primary' : 'bg-border'
                                    }`}
                                />
                            )}
                            <span
                                className={`relative z-10 flex size-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors ${
                                    isCompleted
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : isCurrent
                                          ? 'border-primary bg-accent text-primary ring-4 ring-primary/15'
                                          : 'border-border bg-card text-muted-foreground'
                                }`}
                            >
                                {isCompleted ? (
                                    <Check className="size-4" />
                                ) : (
                                    index + 1
                                )}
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
    );
}
