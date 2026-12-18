const STATUS_MAP: Record<string, { label: string; className: string }> = {
    pending: {
        label: "Menunggu Antrian",
        className:
            "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300",
    },
    diagnosing: {
        label: "Sedang Dilakukan Diagnosa",
        className:
            "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
    },
    waiting_approval: {
        label: "Menunggu Persetujuan",
        className:
            "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300",
    },
    in_progress: {
        label: "Sedang Dikerjakan",
        className:
            "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300",
    },
    ready_for_pickup: {
        label: "Siap Diambil",
        className:
            "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300",
    },
    completed: {
        label: "Selesai",
        className:
            "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
    },
    canceled: {
        label: "Dibatalkan",
        className:
            "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300",
    },
};

export function StatusBadge({ status }: { status: string }) {
    const config = STATUS_MAP[status] ?? {
        label: status,
        className: "bg-slate-100 text-slate-700 border-slate-200",
    };

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.className}`}
        >
            {config.label}
        </span>
    );
}
