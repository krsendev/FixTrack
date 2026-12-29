import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    const { name } = usePage().props;
    const brandName = !name || name === 'Laravel' ? 'FixTrack' : name;

    return (
        <div className="flex items-center gap-2.5">
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-2xs">
                <AppLogoIcon className="size-4.5" />
            </div>
            <span className="font-display truncate text-base font-bold tracking-tight text-foreground">
                {brandName}
            </span>
        </div>
    );
}
