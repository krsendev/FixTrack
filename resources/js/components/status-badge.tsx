const STATUS_MAP: Record<string, { label: string; className: string; step: number }> = {
    pending: {
        label: 'Menunggu',
        className:
            'border-stone-300 bg-stone-100 text-stone-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
        step: 1,
    },
    diagnosing: {
        label: 'Pengecekan',
        className:
            'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-300',
        step: 2,
    },
    waiting_approval: {
        label: 'Perlu Konfirmasi',
        className:
            'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300',
        step: 3,
    },
    in_progress: {
        label: 'Diperbaiki',
        className:
            'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-300',
        step: 4,
    },
    ready_for_pickup: {
        label: 'Siap Diambil',
        className:
            'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
        step: 5,
    },
    completed: {
        label: 'Selesai',
        className:
            'border-emerald-200 bg-emerald-50/80 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300',
        step: 6,
    },
    cancelled: {
        label: 'Dibatalkan',
        className:
            'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
        step: 0,
    },
};

export function getStatusMeta(status: string) {
    return (
        STATUS_MAP[status] ?? {
            label: status,
            className:
                'border-stone-300 bg-stone-100 text-stone-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
            step: 1,
        }
    );
}

export function StatusBadge({ status }: { status: string }) {
    const config = getStatusMeta(status);

    return (
        <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${config.className}`}
        >
            {config.label}
        </span>
    );
}

export function StatusLedDots({ status }: { status: string }) {
    if (status === 'cancelled') {
        return (
            <div className="flex items-center gap-1" title="Dibatalkan">
                {Array.from({ length: 6 }).map((_, idx) => (
                    <span
                        key={idx}
                        className="size-2 rounded-full bg-rose-300 dark:bg-rose-900/80"
                    />
                ))}
            </div>
        );
    }

    const activeCount = getStatusMeta(status).step;
    const litColor =
        status === 'completed' || status === 'ready_for_pickup'
            ? 'bg-emerald-500'
            : 'bg-primary';

    return (
        <div className="flex items-center gap-1" aria-label={`Tahap ${activeCount} dari 6`}>
            {Array.from({ length: 6 }).map((_, idx) => (
                <span
                    key={idx}
                    className={`size-2 rounded-full transition-colors ${
                        idx < activeCount ? litColor : 'bg-border'
                    }`}
                />
            ))}
        </div>
    );
}
