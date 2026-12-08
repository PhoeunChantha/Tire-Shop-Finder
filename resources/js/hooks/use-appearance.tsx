import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

export type Appearance = 'light' | 'dark' | 'system';

const prefersDark = () => {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const setCookie = (name: string, value: string, days = 365) => {
    if (typeof document === 'undefined') {
        return;
    }

    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

/**
 * Pages marked `data-light-only` on <html> (public site + sign-in pages) are designed
 * light-only; dark mode applies to the admin panel and account settings only.
 */
const LIGHT_ONLY_ATTR = 'data-light-only';

const applyTheme = (appearance: Appearance) => {
    const lightOnly = document.documentElement.hasAttribute(LIGHT_ONLY_ATTR);
    const isDark = !lightOnly && (appearance === 'dark' || (appearance === 'system' && prefersDark()));

    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

const mediaQuery = () => {
    if (typeof window === 'undefined') {
        return null;
    }

    return window.matchMedia('(prefers-color-scheme: dark)');
};

const handleSystemThemeChange = () => {
    const currentAppearance = localStorage.getItem('appearance') as Appearance;
    applyTheme(currentAppearance || 'system');
};

const savedAppearance = (): Appearance => (localStorage.getItem('appearance') as Appearance) || 'system';

/** Keep the current layout light, restoring the saved theme when it unmounts. */
export function useLightOnlyTheme() {
    useLayoutEffect(() => {
        document.documentElement.setAttribute(LIGHT_ONLY_ATTR, '');
        applyTheme(savedAppearance());

        return () => {
            document.documentElement.removeAttribute(LIGHT_ONLY_ATTR);
            applyTheme(savedAppearance());
        };
    }, []);
}

export function initializeTheme() {
    const savedAppearance = (localStorage.getItem('appearance') as Appearance) || 'system';

    applyTheme(savedAppearance);

    // Add the event listener for system theme changes...
    mediaQuery()?.addEventListener('change', handleSystemThemeChange);
}

export function useAppearance() {
    const [appearance, setAppearance] = useState<Appearance>('system');

    const updateAppearance = useCallback((mode: Appearance) => {
        setAppearance(mode);

        // Store in localStorage for client-side persistence...
        localStorage.setItem('appearance', mode);

        // Store in cookie for SSR...
        setCookie('appearance', mode);

        applyTheme(mode);
    }, []);

    useEffect(() => {
        const savedAppearance = localStorage.getItem('appearance') as Appearance | null;
        updateAppearance(savedAppearance || 'system');

        return () => mediaQuery()?.removeEventListener('change', handleSystemThemeChange);
    }, [updateAppearance]);

    return { appearance, updateAppearance } as const;
}
