import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import UserProfileDropdownMobile from '@/components/user-profile-dropdown-mobile';
import { useGeolocation } from '@/hooks/use-geolocation';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { House, LayoutDashboard, LocateFixed, type LucideIcon, Menu, Search, Store } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { NAV_LINKS, isActivePath } from './nav-links';
import { SiteLogo } from './site-logo';

interface MobileTabBarProps {
    name: string;
    logo: string | null;
}

/** App-style bottom navigation for phones and tablets (the header nav takes over at `lg`). */
export function MobileTabBar({ name, logo }: MobileTabBarProps) {
    const { t } = useTranslation();
    const { url, props } = usePage<SharedData>();
    const { locate, locating } = useGeolocation();
    const [opening, setOpening] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const near = url.startsWith('/tire-shops?') && url.includes('user_lat=');
    const shop = shopTab(props.auth?.user);

    const findNearby = () =>
        locate()
            .then(({ lat, lng }) =>
                router.get('/tire-shops', { user_lat: lat, user_lng: lng }, { onStart: () => setOpening(true), onFinish: () => setOpening(false) }),
            )
            .catch((code) => toast.error(t(code === 'denied' ? 'location_denied' : 'location_unavailable')));

    const busy = locating || opening;

    return (
        <nav
            aria-label={t('au_nav_mobile')}
            className="tab-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white shadow-[0_-4px_16px_-8px_oklch(0.21_0.012_255/0.18)] lg:hidden"
        >
            <ul className="mx-auto grid h-15 max-w-xl grid-cols-5">
                <li>
                    <TabLink href="/" icon={House} label={t('home')} active={!menuOpen && isActivePath(url, '/')} />
                </li>
                <li>
                    <TabLink
                        href="/tire-shops"
                        icon={Search}
                        label={t('tab_shops')}
                        active={!menuOpen && !near && isActivePath(url, '/tire-shops')}
                    />
                </li>
                <li>
                    <button
                        type="button"
                        onClick={findNearby}
                        disabled={busy}
                        aria-busy={busy}
                        aria-current={near ? 'page' : undefined}
                        className={tabClass(near)}
                    >
                        <span className="-mt-5 flex size-11 items-center justify-center rounded-full bg-brand text-ink shadow-md ring-4 ring-white transition-[scale] duration-150 group-active:scale-90">
                            <LocateFixed aria-hidden className={cn('size-5', busy && 'animate-spin motion-reduce:animate-none')} />
                        </span>
                        <TabLabel>{t('near_me')}</TabLabel>
                    </button>
                </li>
                <li>
                    <TabLink href={shop.href} icon={shop.icon} label={t(shop.label)} active={!menuOpen && isActivePath(url, shop.href)} />
                </li>
                <li>
                    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                        <SheetTrigger className={tabClass(menuOpen)}>
                            <ActiveMark active={menuOpen} />
                            <Menu aria-hidden className="size-6" />
                            <TabLabel>{t('menu')}</TabLabel>
                        </SheetTrigger>
                        <MenuPanel name={name} logo={logo} onNavigate={() => setMenuOpen(false)} />
                    </Sheet>
                </li>
            </ul>
        </nav>
    );
}

/** Same destinations as the account dropdown: admin panel, own shop, or start a listing. */
function shopTab(user?: SharedData['auth']['user']): { href: string; label: string; icon: LucideIcon } {
    const roles = ((user?.roles ?? []) as { name: string }[]).map((r) => r.name);
    if (roles.includes('admin') || roles.includes('super-admin')) return { href: '/admin/dashboard', label: 'tab_admin', icon: LayoutDashboard };
    if (roles.includes('business')) return { href: '/user-dashboard', label: 'tab_my_shop', icon: Store };
    return { href: user ? '/create-business' : '/register', label: 'tab_add_shop', icon: Store };
}

const tabClass = (active: boolean) =>
    cn(
        'group relative flex h-full w-full flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-offset-[-3px]',
        active ? 'text-ink' : 'text-ink-muted',
    );

function TabLink({ href, icon: Icon, label, active }: { href: string; icon: LucideIcon; label: string; active: boolean }) {
    return (
        <Link href={href} aria-current={active ? 'page' : undefined} className={tabClass(active)}>
            <ActiveMark active={active} />
            <Icon aria-hidden className="size-6 transition-[scale] duration-150 group-active:scale-90" strokeWidth={active ? 2.4 : 2} />
            <TabLabel>{label}</TabLabel>
        </Link>
    );
}

function ActiveMark({ active }: { active: boolean }) {
    return (
        <span
            aria-hidden
            className={cn(
                'absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-brand transition-[scale] duration-200 ease-[var(--ease-out-quart)]',
                active ? 'scale-x-100' : 'scale-x-0',
            )}
        />
    );
}

function TabLabel({ children }: { children: string }) {
    return <span className="max-w-full truncate px-0.5 text-[11px] leading-none font-semibold km:leading-[1.5]">{children}</span>;
}

function MenuPanel({ name, logo, onNavigate }: MobileTabBarProps & { onNavigate: () => void }) {
    const { t } = useTranslation();
    const { url, props } = usePage<SharedData>();
    const user = props.auth?.user;

    return (
        <SheetContent side="right" className="site w-[85vw] max-w-sm bg-paper p-0">
            <SheetTitle className="sr-only">{t('menu')}</SheetTitle>
            <div className="border-b border-line px-5 py-4">
                <SiteLogo name={name} logo={logo} />
            </div>
            <nav aria-label={t('menu')} className="flex flex-col p-3">
                {NAV_LINKS.map((link) => {
                    const active = isActivePath(url, link.href);
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={onNavigate}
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
                    <UserProfileDropdownMobile user={user} onLinkClick={onNavigate} />
                ) : (
                    <div className="grid gap-2">
                        <Link
                            href="/register"
                            onClick={onNavigate}
                            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand font-semibold text-ink"
                        >
                            {t('list_your_shop')}
                        </Link>
                        <Link
                            href="/login"
                            onClick={onNavigate}
                            className="inline-flex h-11 items-center justify-center rounded-lg border border-line font-medium text-ink"
                        >
                            {t('login')}
                        </Link>
                    </div>
                )}
            </div>
        </SheetContent>
    );
}
