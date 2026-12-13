import type { BusinessData } from '@/hooks/use-business-settings';
import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ExternalLink, Facebook, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NAV_LINKS } from './nav-links';
import { SiteLogo } from './site-logo';
import { RoadLine } from './tire';

interface SiteFooterProps {
    name: string;
    description: string | null;
    data: BusinessData;
}

/** Only http(s) links are rendered, so admin-entered values can't inject javascript: URLs. */
function safeUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    try {
        const u = new URL(url);
        return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
    } catch {
        return null;
    }
}

const POPULAR_SERVICES = ['tire_installation', 'tire_repair', 'wheel_alignment', 'tire_replacement'] as const;

export function SiteFooter({ name, description, data }: SiteFooterProps) {
    const { t } = useTranslation();

    const socials: { label: string; href: string | null; icon: LucideIcon }[] = [
        { label: 'Facebook', href: safeUrl(data.socialFacebook), icon: Facebook },
        { label: 'Telegram', href: safeUrl(data.socialTelegram), icon: Send },
        { label: 'Messenger', href: safeUrl(data.socialMessenger), icon: MessageCircle },
        ...Object.values(data.customSocialMedia ?? {}).map((s) => ({ label: s.name, href: safeUrl(s.url), icon: ExternalLink })),
    ].filter((s) => s.href);

    return (
        <footer className="relative bg-ink text-white/70">
            <RoadLine />
            <div className="site-container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
                <div className="space-y-4">
                    <SiteLogo name={name} logo={data.systemLogo} inverted />
                    <p className="max-w-xs text-sm leading-relaxed">{description || t('website_description')}</p>
                    {socials.length > 0 && (
                        <ul className="flex gap-2">
                            {socials.map(({ label, href, icon: Icon }) => (
                                <li key={label}>
                                    <a
                                        href={href!}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={label}
                                        title={label}
                                        className="flex size-10 items-center justify-center rounded-full bg-white/5 text-white/70 transition-[background-color,color,translate] duration-200 hover:-translate-y-1 hover:bg-brand hover:text-ink"
                                    >
                                        <Icon aria-hidden className="size-4" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <FooterColumn title={t('quick_links')}>
                    {NAV_LINKS.map((link) => (
                        <li key={link.href}>
                            <Link href={link.href} className="transition-colors hover:text-white">
                                {t(link.label)}
                            </Link>
                        </li>
                    ))}
                </FooterColumn>

                <FooterColumn title={t('services')}>
                    {POPULAR_SERVICES.map((key) => (
                        <li key={key}>
                            <Link href={`/tire-shops?service=${encodeURIComponent(t(key))}`} className="transition-colors hover:text-white">
                                {t(key)}
                            </Link>
                        </li>
                    ))}
                </FooterColumn>

                <FooterColumn title={t('contact_info')}>
                    {data.contactAddress && (
                        <li className="flex gap-2.5">
                            <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                            {data.contactAddress}
                        </li>
                    )}
                    {data.contactPhone && (
                        <li className="flex gap-2.5">
                            <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                            <a href={`tel:${data.contactPhone}`} className="hover:text-white">
                                {data.contactPhone}
                            </a>
                        </li>
                    )}
                    {data.contactEmail && (
                        <li className="flex gap-2.5">
                            <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                            <a href={`mailto:${data.contactEmail}`} className="break-all hover:text-white">
                                {data.contactEmail}
                            </a>
                        </li>
                    )}
                    {!data.contactAddress && !data.contactPhone && !data.contactEmail && (
                        <li>
                            <Link href="/contact" className="hover:text-white">
                                {t('contact_us')}
                            </Link>
                        </li>
                    )}
                </FooterColumn>
            </div>
            <div className="border-t border-white/10">
                <p className="site-container py-5 text-xs text-white/50">
                    &copy; {new Date().getFullYear()} {name}. {t('all_rights_reserved')} {t('map_data_credit')}{' '}
                    <a
                        href="https://www.openstreetmap.org/copyright"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-white"
                    >
                        OpenStreetMap
                    </a>
                </p>
            </div>
        </footer>
    );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div>
            <h3 className="mb-4 text-sm font-semibold tracking-[0.14em] text-white uppercase">{title}</h3>
            <ul className="space-y-2.5 text-sm">{children}</ul>
        </div>
    );
}
