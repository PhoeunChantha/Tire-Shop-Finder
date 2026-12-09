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

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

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
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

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
