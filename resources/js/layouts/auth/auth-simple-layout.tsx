import { Link } from '@inertiajs/react';
import { ShieldCheck, Stethoscope, Wrench } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const FLOW_ITEMS = [
    { icon: Stethoscope, label: 'Diagnosa jelas' },
    { icon: Wrench, label: 'Progres live' },
    { icon: ShieldCheck, label: 'Nota & garansi' },
];

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-2">
            {/* Left: Form */}
            <div className="flex flex-col justify-between p-6 sm:p-10">
                <Link
                    href={home()}
                    className="inline-flex w-fit items-center gap-2.5 font-semibold tracking-tight text-foreground"
                >
                    <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <AppLogoIcon className="size-5" />
                    </div>
                    <span className="text-base">FixTrack</span>
                </Link>

                <div className="mx-auto my-8 w-full max-w-sm">
                    <div className="mb-6">
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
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
                    className="w-fit text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                    ← Beranda & Lacak Tiket
                </Link>
            </div>

            {/* Right: Visual Panel (Light Studio Photo) */}
            <div className="hidden flex-col items-center justify-center border-l border-border bg-card p-10 lg:flex">
                <div className="w-full max-w-xl space-y-5">
                    <div className="overflow-hidden rounded-2xl border border-border bg-muted">
                        <img
                            src="/images/hero-repair.jpg"
                            alt="Meja servis presisi FixTrack"
                            className="aspect-[16/10] w-full object-cover"
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        {FLOW_ITEMS.map(({ icon: Icon, label }) => (
                            <div
                                key={label}
                                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-3 text-xs font-medium text-foreground"
                            >
                                <Icon className="size-4 text-primary" />
                                <span>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
