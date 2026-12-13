import { NotificationBell } from '@/components/notification-bell';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import UserProfileDropdown from '@/components/user-profile-dropdown';
import UserProfileDropdownMobile from '@/components/user-profile-dropdown-mobile';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Menu, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NAV_LINKS, isActivePath } from './nav-links';
import { SiteLogo } from './site-logo';

interface SiteHeaderProps {
    name: string;
    logo: string | null;
}

export function SiteHeader({ name, logo }: SiteHeaderProps) {
    const { t } = useTranslation();
    const { url, props } = usePage<SharedData>();
    const user = props.auth?.user;
    const [open, setOpen] = useState(false);

    return (
        <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/70">
            <div className="site-container flex h-16 items-center justify-between gap-6">
                <SiteLogo name={name} logo={logo} />

                <nav aria-label={t('au_nav_main')} className="hidden items-center gap-1 lg:flex">
                    {NAV_LINKS.map((link) => {
                        const active = isActivePath(url, link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'relative rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                    active ? 'text-ink' : 'text-ink-soft hover:text-ink',
                                    'after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:origin-left after:bg-brand after:transition-transform after:duration-300',
                                    active ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100',
                                )}
                            >
                                {t(link.label)}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden items-center gap-3 lg:flex">
                    <LanguageSwitcher />
                    {user && <NotificationBell tone="site" />}
                    {user ? (
                        <UserProfileDropdown user={user} />
                    ) : (
                        <>
                            <Link href="/login" className="text-sm font-medium text-ink-soft transition-colors hover:text-ink">
                                {t('login')}
                            </Link>
                            <Link
                                href="/register"
                                className="group inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-sm font-semibold text-ink transition-[background-color,scale] duration-150 hover:bg-brand-strong active:scale-[0.97]"
                            >
                                <Plus aria-hidden className="size-4 transition-transform duration-200 group-hover:rotate-90" />
                                {t('list_your_shop')}
                            </Link>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-2 lg:hidden">
                    <LanguageSwitcher />
                    {user && <NotificationBell tone="site" />}
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <button
                                type="button"
                                className="inline-flex size-10 items-center justify-center rounded-lg text-ink hover:bg-paper-deep"
                                aria-label={t('open_menu')}
                            >
                                <Menu className="size-5" />
                            </button>
                        </SheetTrigger>
                        <SheetContent side="right" className="site w-[85vw] max-w-sm bg-paper p-0">
                            <SheetTitle className="sr-only">{t('menu')}</SheetTitle>
                            <div className="border-b border-line px-5 py-4">
                                <SiteLogo name={name} logo={logo} />
                            </div>
                            <nav aria-label={t('au_nav_mobile')} className="flex flex-col p-3">
                                {NAV_LINKS.map((link) => {
                                    const active = isActivePath(url, link.href);
                                    return (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            onClick={() => setOpen(false)}
                                            aria-current={active ? 'page' : undefined}
                                            className={cn(
                                                'rounded-lg px-3 py-3 text-base font-medium',
                                                active ? 'bg-brand-soft text-ink' : 'text-ink-soft hover:bg-paper-deep',
                                            )}
                                        >
                                            {t(link.label)}
                                        </Link>
                                    );
                                })}
                            </nav>
                            <div className="mt-auto border-t border-line p-4">
                                {user ? (
                                    <UserProfileDropdownMobile user={user} onLinkClick={() => setOpen(false)} />
                                ) : (
                                    <div className="grid gap-2">
                                        <Link
                                            href="/register"
                                            onClick={() => setOpen(false)}
                                            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand font-semibold text-ink"
                                        >
                                            {t('list_your_shop')}
                                        </Link>
                                        <Link
                                            href="/login"
                                            onClick={() => setOpen(false)}
                                            className="inline-flex h-11 items-center justify-center rounded-lg border border-line font-medium text-ink"
                                        >
                                            {t('login')}
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
