import { usePage } from '@inertiajs/react';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const { flash } = usePage().props;

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className="bg-dot-grid min-w-0 overflow-x-clip"
            >
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {(flash?.success || flash?.error) && (
                    <div className="px-4 pt-3 md:px-6">
                        {flash.success && (
                            <div className="surface-tactile rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
                                {flash.success}
                            </div>
                        )}
                        {flash.error && (
                            <div className="surface-tactile rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-900">
                                {flash.error}
                            </div>
                        )}
                    </div>
                )}
                {children}
            </AppContent>
        </AppShell>
    );
}
