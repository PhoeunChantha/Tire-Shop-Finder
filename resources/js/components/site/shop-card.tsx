import { formatDistance } from '@/lib/format';
import type { ShopCard as ShopCardData } from '@/types/site';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, Clock, MapPin, Navigation } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RatingStars } from './rating-stars';
import { ShopImage } from './shop-image';

export function ShopCard({ shop }: { shop: ShopCardData }) {
    const { t } = useTranslation();
    const distance = formatDistance(shop.distance);
    const services = shop.services ?? [];

    return (
        <Link
            href={`/tire-shops/${shop.slug}`}
            prefetch="hover"
            className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-[box-shadow,translate] duration-300 ease-[var(--ease-out-quart)] hover:-translate-y-1.5 hover:shadow-lift active:translate-y-0"
        >
            <div className="relative aspect-[16/10] overflow-hidden">
                <ShopImage
                    src={shop.image}
                    alt={shop.name}
                    className="size-full transition-transform duration-500 ease-[var(--ease-out-quart)] group-hover:scale-[1.06]"
                />
                {distance && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-go px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                        <Navigation aria-hidden className="size-3" />
                        {distance}
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5">
                <h3 className="text-2xl leading-tight font-bold text-ink transition-colors group-hover:text-brand-strong">{shop.name}</h3>

                <div className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
                    {shop.reviews_count > 0 ? (
                        <>
                            <RatingStars value={shop.rating} />
                            <span className="font-medium text-ink">{shop.rating.toFixed(1)}</span>
                            <span className="text-ink-muted">({shop.reviews_count})</span>
                        </>
                    ) : (
                        <span className="rounded bg-brand-soft px-1.5 py-0.5 text-xs font-medium text-ink">{t('new_listing')}</span>
                    )}
                </div>

                <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
                    {shop.location && (
                        <li className="flex items-start gap-2">
                            <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-muted" />
                            <span className="line-clamp-1">{shop.location}</span>
                        </li>
                    )}
                    {shop.formatted_hours && (
                        <li className="flex items-center gap-2">
                            <Clock aria-hidden className="size-4 shrink-0 text-ink-muted" />
                            {shop.formatted_hours}
                        </li>
                    )}
                </ul>

                {services.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={t('services')}>
                        {services.slice(0, 3).map((name) => (
                            <li key={name} className="rounded-md bg-paper-deep px-2 py-1 text-xs font-medium text-ink-soft">
                                {name}
                            </li>
                        ))}
                    </ul>
                )}

                <span className="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-ink">
                    {t('view_details')}
                    <span className="flex size-9 items-center justify-center rounded-full bg-paper-deep transition-colors duration-200 group-hover:bg-brand">
                        <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:rotate-45" />
                    </span>
                </span>
            </div>
            <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-brand transition-transform duration-300 ease-[var(--ease-out-quart)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
        </Link>
    );
}

export function ShopCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-2xl border border-line bg-white" aria-hidden>
            <div className="aspect-[16/10] animate-pulse bg-paper-deep" />
            <div className="space-y-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-paper-deep" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-paper-deep" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-paper-deep" />
            </div>
        </div>
    );
}
