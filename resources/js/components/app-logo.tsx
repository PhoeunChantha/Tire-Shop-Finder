import useBusinessSettings, { type BusinessSettings } from '@/hooks/use-business-settings';
import { useTranslation } from '@/hooks/useTranslation';

interface AppLogoProps {
    businessSettings?: BusinessSettings;
    className?: string;
    showName?: boolean;
}

/**
 * Admin brand lockup: the tyre mark (same as the favicon) + business name.
 * The mark stays legible at small sizes and on the dark sidebar.
 */
export default function AppLogo({ businessSettings, className = '', showName = true }: AppLogoProps) {
    const { getBusinessName } = useBusinessSettings(businessSettings);
    const { locale } = useTranslation();
    const name = getBusinessName(locale) || 'Tire Shop Finder';

    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <img src="/favicon.svg" alt="" aria-hidden className="size-9 shrink-0 rounded-lg ring-1 ring-white/10" />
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
