import { Link } from '@inertiajs/react';
import { StatusBadge, StatusLedDots } from '@/components/status-badge';
import { formatRupiah } from '@/lib/format';

export type BayOrderItem = {
    id: number;
    ticket_code: string;
    device_brand: string;
    device_model: string;
    problem_description?: string | null;
    status: string;
    estimated_cost: string | null;
    created_at: string;
    customer?: { id: number; name: string } | null;
    technician?: { id: number; name: string } | null;
    device_category?: { id: number; name: string } | null;
    payment?: { status: string; total_amount: string } | null;
};

function getInitials(name?: string | null): string {
    if (!name) return '—';
    const clean = name.replace(/\(.*?\)/g, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '—';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function TicketBayCard({
    order,
    href,
    showCustomer = false,
}: {
    order: BayOrderItem;
    href: string;
    showCustomer?: boolean;
}) {
    const price =
        order.payment?.status === 'paid'
            ? order.payment.total_amount
            : order.estimated_cost;

    const badgeName = showCustomer
        ? order.customer?.name
        : order.technician?.name;

    return (
        <Link
            href={href}
            className="surface-tactile group block rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/60"
        >
            <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground group-hover:text-primary">
                    {order.ticket_code}
                </span>
                <StatusLedDots status={order.status} />
            </div>

            <div className="mt-2 flex items-start justify-between gap-2">
                <h3 className="font-display truncate text-[15px] font-bold text-foreground">
                    {order.device_brand} {order.device_model}
                </h3>
                <StatusBadge status={order.status} />
            </div>

            <p className="mt-1 truncate text-xs text-muted-foreground">
                {order.problem_description || order.device_category?.name || 'Belum ada keterangan'}
            </p>

            <div className="mt-3.5 flex items-center justify-between border-t border-dashed border-border pt-3">
                <div className="flex min-w-0 items-center gap-2">
                    <span
                        title={badgeName ?? 'Belum ada teknisi'}
                        className="flex size-6 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-[10px] font-semibold text-foreground"
                    >
                        {getInitials(badgeName)}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                        {badgeName ? badgeName.replace(/\s*\(.*?\)/, '') : 'Belum ada teknisi'}
                    </span>
                </div>
                <span className="text-xs font-semibold tabular-nums text-foreground">
                    {formatRupiah(price)}
                </span>
            </div>
        </Link>
    );
}
