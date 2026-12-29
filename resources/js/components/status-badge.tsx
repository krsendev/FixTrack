const STATUS_MAP: Record<string, { label: string; dotClass: string; className: string; step: number }> = {
    pending: {
        label: 'Antrean',
        dotClass: 'bg-orange-500',
        className: 'bg-orange-50 text-orange-800 border-orange-200',
        step: 1,
    },
    diagnosing: {
        label: 'Diagnosa',
        dotClass: 'bg-slate-500',
        className: 'bg-slate-100 text-slate-700 border-slate-300',
        step: 2,
    },
    waiting_approval: {
        label: 'Approval',
        dotClass: 'bg-amber-500',
        className: 'bg-amber-50 text-amber-800 border-amber-300',
        step: 3,
    },
    in_progress: {
        label: 'Perbaikan',
        dotClass: 'bg-orange-600',
        className: 'bg-orange-50 text-orange-800 border-orange-300',
        step: 4,
    },
    ready_for_pickup: {
        label: 'Siap Diambil',
        dotClass: 'bg-emerald-500',
        className: 'bg-emerald-50 text-emerald-800 border-emerald-300',
        step: 5,
    },
    completed: {
        label: 'Selesai',
        dotClass: 'bg-green-600',
        className: 'bg-green-50 text-green-800 border-green-300',
        step: 6,
    },
    cancelled: {
        label: 'Dibatalkan',
        dotClass: 'bg-rose-500',
        className: 'bg-rose-50 text-rose-800 border-rose-300',
        step: 0,
    },
};

export function getStatusMeta(status: string) {
    return (
        STATUS_MAP[status] ?? {
            label: status,
            dotClass: 'bg-slate-400',
            className: 'bg-slate-100 text-slate-700 border-slate-200',
            step: 1,
        }
    );
}

export function StatusBadge({ status }: { status: string }) {
    const config = getStatusMeta(status);

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold whitespace-nowrap ${config.className}`}
        >
            <span className={`size-1.5 rounded-full ${config.dotClass}`} />
            {config.label}
        </span>
    );
}

export function StatusLedDots({ status }: { status: string }) {
    if (status === 'cancelled') {
        return (
            <div className="flex items-center gap-1" title="Dibatalkan">
                {Array.from({ length: 6 }).map((_, idx) => (
                    <span key={idx} className="size-2 rounded-full bg-rose-300" />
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
