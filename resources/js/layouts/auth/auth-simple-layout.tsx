import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-background p-6 md:p-10">
            <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground"
                        >
                            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                                <AppLogoIcon className="size-6" />
                            </div>
                            <div className="text-left leading-tight">
                                <div className="text-lg font-semibold">FixTrack</div>
                                <div className="text-xs font-normal text-muted-foreground">
                                    Servis & Tracking Gadget
                                </div>
                            </div>
                        </Link>

                        <div className="space-y-1 text-center">
                            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
                            <p className="text-sm text-muted-foreground">{description}</p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
            <Link
                href={home()}
                className="mt-5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
                Kembali ke beranda & lacak tiket
            </Link>
        </div>
    );
}
