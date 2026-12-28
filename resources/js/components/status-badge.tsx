const STATUS_MAP: Record<string, { label: string; dotClass: string; className: string }> = {
    pending: {
        label: 'Menunggu Antrean',
        dotClass: 'bg-slate-400',
        className: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    },
    diagnosing: {
        label: 'Sedang Didiagnosa',
        dotClass: 'bg-sky-500',
        className: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
    },
    waiting_approval: {
        label: 'Menunggu Persetujuan',
        dotClass: 'bg-amber-500',
        className: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    },
    in_progress: {
        label: 'Sedang Dikerjakan',
        dotClass: 'bg-teal-500',
        className: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
    },
    ready_for_pickup: {
        label: 'Siap Diambil',
        dotClass: 'bg-emerald-500',
        className: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    },
    completed: {
        label: 'Selesai',
        dotClass: 'bg-green-600',
        className: 'bg-green-50 text-green-800 border-green-200 dark:bg-green-950/60 dark:text-green-300 dark:border-green-800',
    },
    cancelled: {
        label: 'Dibatalkan',
        dotClass: 'bg-rose-500',
        className: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    },
};

export function StatusBadge({ status }: { status: string }) {
    const config = STATUS_MAP[status] ?? {
        label: status,
        dotClass: 'bg-slate-400',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${config.className}`}
        >
            <span className={`size-1.5 rounded-full ${config.dotClass}`} />
            {config.label}
        </span>
    );
}
