/** Single source of truth for public navigation. Labels are i18n keys. */
export const NAV_LINKS = [
    { href: '/', label: 'home' },
    { href: '/tire-shops', label: 'find_tire_shops' },
    { href: '/about', label: 'about' },
    { href: '/contact', label: 'contact' },
] as const;

export function isActivePath(current: string, href: string): boolean {
    const path = current.split('?')[0];
    return href === '/' ? path === '/' : path.startsWith(href);
}
