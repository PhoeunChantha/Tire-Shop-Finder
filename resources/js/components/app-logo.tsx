import useBusinessSettings, { type BusinessSettings } from '@/hooks/use-business-settings';
import { useTranslation } from '@/hooks/useTranslation';
import { getImageUrl } from '@/lib/imageHelper';
import { useState } from 'react';

interface AppLogoProps {
    businessSettings?: BusinessSettings;
    className?: string;
    showName?: boolean;
}

/**
 * Admin brand lockup: uploaded logo (fallback: the static tyre mark) + business name.
 */
export default function AppLogo({ businessSettings, className = '', showName = true }: AppLogoProps) {
    const { getBusinessName, businessData } = useBusinessSettings(businessSettings);
    const [failed, setFailed] = useState(false);
    const logo = businessData.systemLogo && !failed ? getImageUrl(businessData.systemLogo, 'business-settings') : null;
    const { locale } = useTranslation();
    const name = getBusinessName(locale) || 'Tire Shop Finder';

    return (
        <div className={`flex items-center gap-3 ${className}`}>
            {logo ? (
                // Uploaded logo (Business settings → Branding) on a light tile so dark artwork stays visible.
                <img
                    src={logo}
                    alt=""
                    aria-hidden
                    onError={() => setFailed(true)}
                    className="size-9 shrink-0 rounded-lg bg-white object-contain p-0.5 ring-1 ring-white/10"
                />
            ) : (
                <img src="/favicon.svg" alt="" aria-hidden className="size-9 shrink-0 rounded-lg ring-1 ring-white/10" />
            )}
            {showName && (
                <div className="grid flex-1 text-left leading-tight">
                    <span className="truncate font-display text-base font-bold tracking-wide uppercase" title={name}>
                        {name}
                    </span>
                    <span className="text-[11px] font-medium tracking-[0.18em] text-sidebar-primary uppercase">
                        {locale === 'km' ? 'គ្រប់គ្រង' : 'Admin'}
                    </span>
                </div>
            )}
        </div>
    );
}
