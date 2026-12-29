import { Moon, Sun } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className }: { className?: string }) {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <div
            role="group"
            aria-label="Pilih tema tampilan"
            className={cn(
                'inline-flex items-center rounded-lg border border-border bg-secondary p-0.5 text-xs font-medium',
                className,
            )}
        >
            <button
                type="button"
                onClick={() => updateAppearance('light')}
                aria-pressed={appearance === 'light'}
                title="Tema terang"
                className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors',
                    appearance === 'light'
                        ? 'bg-card text-foreground shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground',
                )}
            >
                <Sun className={cn('size-3.5', appearance === 'light' && 'text-primary')} />
                <span className="hidden sm:inline">Terang</span>
            </button>
            <button
                type="button"
                onClick={() => updateAppearance('dark')}
                aria-pressed={appearance === 'dark'}
                title="Tema gelap"
                className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors',
                    appearance === 'dark'
                        ? 'bg-card text-foreground shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground',
                )}
            >
                <Moon className={cn('size-3.5', appearance === 'dark' && 'text-primary')} />
                <span className="hidden sm:inline">Gelap</span>
            </button>
        </div>
    );
}
