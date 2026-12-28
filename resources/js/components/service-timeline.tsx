import { StatusBadge } from '@/components/status-badge';
import { formatDateTime, ROLE_LABELS } from '@/lib/format';

export type TimelineLog = {
    id: number;
    status_snapshot: string;
    note: string;
    created_at: string;
    user?: {
        id: number;
        name: string;
        role?: string;
    } | null;
};

export function ServiceTimeline({ logs }: { logs: TimelineLog[] }) {
    if (logs.length === 0) {
        return (
            <p className="py-6 text-center text-sm text-muted-foreground">
                Belum ada catatan progres untuk tiket ini.
            </p>
        );
    }

    return (
        <ol className="relative space-y-5 border-l border-border pl-5">
            {logs.map((log, index) => (
                <li key={log.id} className="relative">
                    <span
                        className={`absolute top-1.5 -left-[25px] size-2.5 rounded-full ring-4 ring-card ${
                            index === 0 ? 'bg-primary' : 'bg-muted-foreground/40'
                        }`}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={log.status_snapshot} />
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {formatDateTime(log.created_at)}
                        </span>
                        {log.user && (
                            <span className="text-xs text-muted-foreground">
                                oleh <strong className="font-medium text-foreground">{log.user.name}</strong>
                                {log.user.role ? ` (${ROLE_LABELS[log.user.role] ?? log.user.role})` : ''}
                            </span>
                        )}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                        {log.note}
                    </p>
                </li>
            ))}
        </ol>
    );
}
