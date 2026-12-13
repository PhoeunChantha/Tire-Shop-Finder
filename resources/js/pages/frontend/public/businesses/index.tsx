import { SEOHead } from '@/components/seo-head';
import { DirectoryFilters } from '@/components/site/directory-filters';
import { EmptyState } from '@/components/site/empty-state';
import { PageHero } from '@/components/site/page-hero';
import { Pagination } from '@/components/site/pagination';
import { Reveal } from '@/components/site/reveal';
import { ShopCard, ShopCardSkeleton } from '@/components/site/shop-card';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { type Coords, useGeolocation } from '@/hooks/use-geolocation';
import { useLocationCascade } from '@/hooks/use-location-cascade';
import WebsiteLayout from '@/layouts/website-layout';
import { toast } from '@/lib/toast';
import type { Option, ResourcePage, ShopCard as ShopCardData } from '@/types/site';
import { router } from '@inertiajs/react';
import { Loader2, LocateFixed, Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Filters {
    search?: string;
    service?: string;
    province_id?: string;
    district_id?: string;
    commune_id?: string;
    village_id?: string;
}

interface DirectoryProps {
    businesses: ResourcePage<ShopCardData>;
    provinces: Option[];
    filters: Filters;
    userLocation: { lat: number; lng: number } | null;
}

const SKELETONS = Array.from({ length: 6 }, (_, i) => i);

export default function Directory({ businesses, provinces, filters, userLocation }: DirectoryProps) {
    const { t } = useTranslation();
    const [search, setSearch] = useState(filters.search ?? '');
    const [service, setService] = useState(filters.service ?? '');
    const [coords, setCoords] = useState<Coords | null>(userLocation);
    const [loading, setLoading] = useState(false);
    const [sheetOpen, setSheetOpen] = useState(false);
    const cascade = useLocationCascade(filters);
    const { locate, locating } = useGeolocation();

    // Keep local state in sync after back/forward navigation.
    useEffect(() => setCoords(userLocation), [userLocation]);

    const visit = (params: Record<string, string | number | undefined>) => {
        const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));
        setSheetOpen(false);
        router.get('/tire-shops', query, {
            preserveState: true,
            only: ['businesses', 'filters', 'userLocation'],
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    /** Near-me search sorts by distance and ignores the area dropdowns. */
    const searchFrom = (c: Coords | null) => visit(c ? { search, service, user_lat: c.lat, user_lng: c.lng } : { search, service, ...cascade.value });

    const apply = () => searchFrom(coords);

    const nearMe = () =>
        locate()
            .then((c) => {
                setCoords(c);
                cascade.reset();
                searchFrom(c);
            })
            .catch((code) => toast.error(t(code === 'denied' ? 'location_denied' : 'location_unavailable')));

    const useCoords = (c: Coords) => {
        setCoords(c);
        cascade.reset();
        searchFrom(c);
    };

    const clearAll = () => {
        setSearch('');
        setService('');
        setCoords(null);
        cascade.reset();
        visit({});
    };

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        apply();
    };

    const activeChips = [
        filters.search && { key: 'search', label: `“${filters.search}”` },
        filters.service && { key: 'service', label: filters.service },
        userLocation && { key: 'near', label: t('near_me') },
        filters.province_id && { key: 'area', label: provinces.find((p) => String(p.id) === filters.province_id)?.name ?? t('province') },
    ].filter(Boolean) as { key: string; label: string }[];

    const removeChip = (key: string) => {
        const next: Record<string, string | number | undefined> = {
            search,
            service,
            ...cascade.value,
            user_lat: coords?.lat,
            user_lng: coords?.lng,
        };

        switch (key) {
            case 'search':
                setSearch('');
                next.search = undefined;
                break;
            case 'service':
                setService('');
                next.service = undefined;
                break;
            case 'near':
                setCoords(null);
                next.user_lat = undefined;
                next.user_lng = undefined;
                break;
            case 'area':
                cascade.reset();
                next.province_id = next.district_id = next.commune_id = next.village_id = undefined;
                break;
        }

        visit(next);
    };

    const { data, meta } = businesses;

    const filterPanel = (
        <DirectoryFilters
            provinces={provinces}
            cascade={cascade}
            service={service}
            onServiceChange={setService}
            coords={coords}
            locating={locating}
            onNearMe={nearMe}
            onUseCoords={useCoords}
            onApply={apply}
            onClear={clearAll}
            hasActive={activeChips.length > 0}
        />
    );

    return (
        <WebsiteLayout>
            <SEOHead
                title={userLocation ? t('nearest_tire_shops') : t('find_tire_shops_near_you')}
                description={t('discover_verified_professionals')}
                type="website"
            />

            <PageHero
                compact={Boolean(userLocation)}
                eyebrow={t('cambodia_tire_directory')}
                title={t('find_tire_shops_near_you')}
                description={t('discover_verified_professionals')}
            >
                <form onSubmit={submitSearch} role="search" className="flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row">
                    <label className="relative flex-1">
                        <span className="sr-only">{t('search_placeholder_detailed')}</span>
                        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t('search_placeholder_detailed')}
                            className="h-12 w-full rounded-xl bg-paper pr-3 pl-12 text-base text-ink outline-none placeholder:text-ink-muted focus:ring-2 focus:ring-brand"
                        />
                    </label>
                    <button
                        type="button"
                        onClick={nearMe}
                        disabled={locating}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line px-4 font-semibold text-ink transition-colors hover:bg-paper disabled:opacity-60"
                    >
                        {locating ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <LocateFixed aria-hidden className="size-4 text-go" />}
                        {t('near_me')}
                    </button>
                    <button
                        type="submit"
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-semibold text-ink transition-colors hover:bg-brand-strong"
                    >
                        <Search aria-hidden className="size-4" />
                        {t('search')}
                    </button>
                </form>
            </PageHero>

            <div className="site-container py-10 md:py-14">
                <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
                    {/* Desktop filters */}
                    <aside className="hidden lg:block" aria-label={t('filters')}>
                        <div className="sticky top-24 rounded-2xl border border-line bg-white p-5 shadow-card">{filterPanel}</div>
                    </aside>

                    {/* Mobile filters */}
                    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                        <SheetContent side="left" className="site w-[88vw] max-w-sm overflow-y-auto bg-white p-5">
                            <SheetTitle className="mb-4 font-display text-2xl font-bold text-ink uppercase">{t('filters')}</SheetTitle>
                            {filterPanel}
                        </SheetContent>
                    </Sheet>

                    <section aria-live="polite" aria-busy={loading}>
                        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <h2 className="text-3xl font-bold text-ink uppercase">
                                    {userLocation ? t('nearest_tire_shops') : t('available_tire_shops')}
                                </h2>
                                <p className="mt-1 text-ink-soft">{t('shops_found_count', { count: meta.total })}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSheetOpen(true)}
                                className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink lg:hidden"
                            >
                                <SlidersHorizontal aria-hidden className="size-4" />
                                {t('filters')}
                                {activeChips.length > 0 && (
                                    <span className="flex size-5 items-center justify-center rounded-full bg-brand text-xs">
                                        {activeChips.length}
                                    </span>
                                )}
                            </button>
                        </div>

                        {activeChips.length > 0 && (
                            <ul className="mb-6 flex flex-wrap gap-2" aria-label={t('active_filters')}>
                                {activeChips.map((chip) => (
                                    <li key={chip.key}>
                                        <button
                                            type="button"
                                            onClick={() => removeChip(chip.key)}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pr-2 pl-3 text-sm text-ink transition-colors hover:border-ink/30"
                                            aria-label={`${t('remove')} ${chip.label}`}
                                        >
                                            {chip.label}
                                            <X aria-hidden className="size-3.5 text-ink-muted" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {loading ? (
                            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                {SKELETONS.map((i) => (
                                    <ShopCardSkeleton key={i} />
                                ))}
                            </div>
                        ) : data.length > 0 ? (
                            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                {data.map((shop, i) => (
                                    <Reveal key={shop.id} index={i % 3} className="h-full">
                                        <ShopCard shop={shop} />
                                    </Reveal>
                                ))}
                            </div>
                        ) : (
                            <EmptyState icon={SearchX} title={t('no_tire_shops_found')} description={t('no_shops_description')}>
                                {activeChips.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={clearAll}
                                        className="inline-flex h-11 items-center rounded-lg bg-ink px-5 font-semibold text-white"
                                    >
                                        {t('clear_all_filters')}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={nearMe}
                                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-5 font-semibold text-ink"
                                >
                                    <LocateFixed aria-hidden className="size-4 text-go" />
                                    {t('try_near_me')}
                                </button>
                            </EmptyState>
                        )}

                        {!loading && meta.last_page > 1 && (
                            <div className="mt-12 flex flex-col items-center gap-3">
                                <Pagination links={meta.links} />
                                <p className="text-sm text-ink-muted">{t('showing_range', { from: meta.from, to: meta.to, total: meta.total })}</p>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </WebsiteLayout>
    );
}
