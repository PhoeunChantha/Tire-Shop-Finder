import { usePage } from '@inertiajs/react';

/** Riel per US dollar when the admin has not set one (Business settings → Currency). */
export const DEFAULT_KHR_RATE = 4100;

export function parseRate(raw: unknown): number {
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : DEFAULT_KHR_RATE;
}

/** Admin-set exchange rate (riel per 1 USD), shared with every page. */
export function useExchangeRate(): number {
    const { businessSettings } = usePage<{ businessSettings?: Record<string, string | null> }>().props;
    return parseRate(businessSettings?.exchange_rate_khr);
}
