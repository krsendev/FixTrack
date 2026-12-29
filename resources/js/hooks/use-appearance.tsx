import { useSyncExternalStore } from 'react';

export type ResolvedAppearance = 'light' | 'dark';
export type Appearance = ResolvedAppearance;

export type UseAppearanceReturn = {
    readonly appearance: Appearance;
    readonly resolvedAppearance: ResolvedAppearance;
    readonly updateAppearance: (mode: Appearance) => void;
    readonly toggleAppearance: () => void;
};

const listeners = new Set<() => void>();
let currentAppearance: Appearance = 'light';

const setCookie = (name: string, value: string, days = 365): void => {
    if (typeof document === 'undefined') {
        return;
    }

    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

const getStoredAppearance = (): Appearance => {
    if (typeof window === 'undefined') {
        return 'light';
    }

    return localStorage.getItem('appearance') === 'dark' ? 'dark' : 'light';
};

const applyTheme = (appearance: Appearance): void => {
    if (typeof document === 'undefined') {
        return;
    }

    const isDark = appearance === 'dark';

    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

const subscribe = (callback: () => void) => {
    listeners.add(callback);

    return () => listeners.delete(callback);
};

const notify = (): void => listeners.forEach((listener) => listener());

export function initializeTheme(): void {
    if (typeof window === 'undefined') {
        return;
    }

    const normalized = getStoredAppearance();
    if (localStorage.getItem('appearance') !== normalized) {
        localStorage.setItem('appearance', normalized);
        setCookie('appearance', normalized);
    }

    currentAppearance = normalized;
    applyTheme(currentAppearance);
}

export function useAppearance(): UseAppearanceReturn {
    const appearance: Appearance = useSyncExternalStore(
        subscribe,
        () => currentAppearance,
        () => 'light',
    );

    const updateAppearance = (mode: Appearance): void => {
        const next: Appearance = mode === 'dark' ? 'dark' : 'light';
        currentAppearance = next;

        localStorage.setItem('appearance', next);
        setCookie('appearance', next);

        applyTheme(next);
        notify();
    };

    const toggleAppearance = (): void => {
        updateAppearance(currentAppearance === 'dark' ? 'light' : 'dark');
    };

    return {
        appearance,
        resolvedAppearance: appearance,
        updateAppearance,
        toggleAppearance,
    } as const;
}
