import i18n from '@/lib/i18n';

/** Distance in km → "850 m" / "3.2 km". */
export function formatDistance(km: number | null | undefined): string | null {
    if (km === null || km === undefined || Number.isNaN(km)) return null;
    return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

/** Price in its currency: "$12" / "$12.50" or "40,000៛"; null when empty. */
export function formatPrice(value: string | number | null | undefined, currency: string | null = 'USD'): string | null {
    if (value === null || value === undefined || value === '') return null;
    const n = Number(value);
    if (Number.isNaN(n)) return null;
    if (currency === 'KHR') return `${Math.round(n).toLocaleString('en-US')}៛`;
    return `$${n % 1 === 0 ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** BCP-47 locale for dates/numbers in the current UI language. */
export function dateLocale(lang: string = i18n.language): string {
    return lang?.startsWith('km') ? 'km-KH' : 'en-US';
}

export function formatDate(iso: string | null, locale: string = i18n.language): string {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString(dateLocale(locale), {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function initials(name: string | null | undefined): string {
    if (!name) return '?';
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]!.toUpperCase())
        .join('');
}

/** Google Maps URLs (open in a new tab; work on every platform). */
export const mapsUrl = {
    place: (lat: string | number, lng: string | number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    directions: (lat: string | number, lng: string | number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
};

/** True/false when both "HH:mm" times exist; null when unknown. Handles overnight hours. */
export function isOpenNow(open: string | null, close: string | null, now = new Date()): boolean | null {
    if (!open || !close) return null;
    const toMin = (hhmm: string) => {
        const [h, m] = hhmm.split(':').map(Number);
        return h * 60 + (m || 0);
    };
    const cur = now.getHours() * 60 + now.getMinutes();
    const o = toMin(open);
    const c = toMin(close);
    return o <= c ? cur >= o && cur < c : cur >= o || cur < c;
}
