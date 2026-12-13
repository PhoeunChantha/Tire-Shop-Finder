import { MobileTabBar } from '@/components/site/mobile-tab-bar';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import ScrollToTopButton from '@/components/ui/scroll-to-top-button';
import { useLightOnlyTheme } from '@/hooks/use-appearance';
import useBusinessSettings, { type BusinessSettings } from '@/hooks/use-business-settings';
import { useTranslation as useLaravelTranslation } from '@/hooks/useTranslation';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface WebsiteLayoutProps {
    children: ReactNode;
    title?: string;
    businessSettings?: BusinessSettings;
}

export default function WebsiteLayout({ children, title, businessSettings }: WebsiteLayoutProps) {
    useLightOnlyTheme();
    const { t } = useTranslation();
    const { locale } = useLaravelTranslation();
    const { businessData, getBusinessName, getWebsiteDescription } = useBusinessSettings(businessSettings);
    const name = getBusinessName(locale);

    return (
        <div className="site site-shell flex min-h-screen flex-col bg-paper text-ink">
            {title && <Head title={title} />}
            <a href="#main" className="sr-only z-50 rounded-md bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
                {t('au_skip_to_content')}
            </a>

            <SiteHeader name={name} logo={businessData.systemLogo} />

            <main id="main" className="flex-1">
                {children}
            </main>

            <SiteFooter name={name} description={getWebsiteDescription(locale)} data={businessData} />
            <MobileTabBar name={name} logo={businessData.systemLogo} />
            <ScrollToTopButton className="bottom-36 bg-ink text-brand hover:bg-ink/90 lg:bottom-6" />
        </div>
    );
}
