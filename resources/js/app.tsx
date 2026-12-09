import { useTranslation } from 'react-i18next';
import '../css/app.css';
import './lib/i18n';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import { initializeTheme } from './hooks/use-appearance';
import i18n from './lib/i18n';
import { setUploadsBaseUrl } from './lib/imageHelper';
import { registerServiceWorker } from './lib/push';

// Tab title suffix: the business name from Business settings, in the current language.
let settingsName: { en?: string; km?: string; fallback?: string } = {};
function siteName(): string {
    const lang = i18n.language?.startsWith('km') ? 'km' : 'en';
    return settingsName[lang] || settingsName.en || settingsName.fallback || import.meta.env.VITE_APP_NAME || 'Tire Shop Finder';
}
function readSettingsName(props: Record<string, unknown> | undefined) {
    const s = (props?.businessSettings ?? {}) as Record<string, string | null | undefined>;
    let tr: { en?: string; km?: string } = {};
    try {
        tr = s.name_translations ? JSON.parse(s.name_translations) : {};
    } catch {
        /* plain string */
    }
    settingsName = { en: tr.en?.trim(), km: tr.km?.trim(), fallback: s.name?.trim() || undefined };
}

// Make toast available globally
window.toast = toast;

// Flash message handler using Sonner
const showFlashMessages = (page) => {
    const flash = page.props.flash;
    if (flash?.success) {
        toast.success(flash.success);
    }
    if (flash?.error) {
        toast.error(flash.error);
    }
    if (flash?.info) {
        toast.info(flash.info);
    }
    if (flash?.warning) {
        toast.warning(flash.warning);
    }
};

/** Toaster's screen-reader label follows the UI language. */
function LocalizedToaster() {
    const { t } = useTranslation();
    return <Toaster containerAriaLabel={t('ui_notifications')} />;
}

createInertiaApp({
    title: (title) => {
        const name = siteName();
        return title && title !== name ? `${title} - ${name}` : name;
    },
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);
        readSettingsName(props.initialPage.props as Record<string, unknown>);
        router.on('navigate', (e) => readSettingsName(e.detail.page.props as Record<string, unknown>));

        // Image URLs: local /uploads in dev, Neon Object Storage in production
        setUploadsBaseUrl(props.initialPage.props?.uploadsUrl);

        // Show flash messages on page render
        showFlashMessages(props.initialPage);

        // Sync i18n language with Laravel locale on initial load
        const initialLocale = props.initialPage.props?.locale;
        if (initialLocale && ['en', 'km'].includes(initialLocale) && initialLocale !== i18n.language) {
            i18n.changeLanguage(initialLocale);
        }

        registerServiceWorker();

        root.render(
            <>
                <App {...props} />
                <LocalizedToaster />
            </>,
        );
    },
    progress: {
        color: '#F59E0B',
    },
});

// Listen for Inertia page changes to show flash messages and sync language
router.on('success', (event) => {
    showFlashMessages(event.detail.page);

    // Sync i18n language with Laravel locale on page navigation
    const laravelLocale = event.detail.page.props?.locale;
    if (laravelLocale && ['en', 'km'].includes(laravelLocale) && laravelLocale !== i18n.language) {
        i18n.changeLanguage(laravelLocale);
    }
});

// This will set light / dark mode on load...
initializeTheme();
