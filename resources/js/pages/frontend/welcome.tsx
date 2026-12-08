import { BannerCarousel } from '@/components/BannerCarousel';
import { SEOHead } from '@/components/seo-head';
import { EmptyState } from '@/components/site/empty-state';
import { SectionHeading } from '@/components/site/section-heading';
import { ShopCard } from '@/components/site/shop-card';
import useBusinessSettings from '@/hooks/use-business-settings';
import { useGeolocation } from '@/hooks/use-geolocation';
import WebsiteLayout from '@/layouts/website-layout';
import type { Banner, ShopCard as ShopCardData } from '@/types/site';
import { Link, router } from '@inertiajs/react';
import { ArrowRight, Check, Loader2, LocateFixed, MapPin, Search, ShieldCheck, Star, Wrench } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface WelcomeProps {
    banners: Banner[];
    featuredBusinesses: ShopCardData[];
    stats: { shops: number; provinces: number };
}

export default function Welcome({ banners, featuredBusinesses, stats }: WelcomeProps) {
    const { t } = useTranslation();
    const { businessData } = useBusinessSettings();

    const shopCount = Number(businessData.statsTireShops) || stats.shops;
    const provinceCount = Number(businessData.statsProvincesCovered) || stats.provinces;
    const avgRating = Number(businessData.statsAverageRating) || null;

    return (
        <WebsiteLayout>
            <SEOHead title={t('find_tire_shops')} description={t('hero_subtitle')} type="website" />

            {/* ---------- Hero ---------- */}
            <section className="relative isolate overflow-hidden bg-ink text-white">
                {banners.length > 0 && (
                    <div aria-hidden className="absolute inset-0 -z-20 opacity-30">
                        <BannerCarousel banners={banners} backgroundOnly className="h-full" />
                    </div>
                )}
                <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/95 to-ink/60" />
                <div aria-hidden className="absolute inset-0 -z-10 tread-pattern" />

                <div className="site-container grid gap-12 pt-16 pb-20 md:pt-24 md:pb-28 lg:grid-cols-[1.25fr_1fr] lg:items-end">
                    <div>
                        <p className="mb-5 inline-flex animate-rise items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
                            <ShieldCheck aria-hidden className="size-3.5 text-brand" />
                            {t('hero_eyebrow')}
                        </p>
                        <h1 className="animate-rise text-5xl leading-[0.92] font-bold uppercase [animation-delay:60ms] sm:text-6xl lg:text-7xl">
                            {t('hero_title_1')} <span className="text-brand">{t('hero_title_2')}</span>
                        </h1>
                        <p className="mt-6 max-w-xl animate-rise text-lg leading-relaxed text-white/70 [animation-delay:120ms]">
                            {t('hero_subtitle')}
                        </p>

                        <NearMeAction />
                    </div>

                    <dl className="grid animate-rise grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 [animation-delay:240ms] lg:grid-cols-1">
                        <Stat value={shopCount > 0 ? `${shopCount.toLocaleString()}` : '—'} label={t('verified_shops')} />
                        <Stat value={String(provinceCount)} label={t('provinces_covered')} />
                        <Stat value={avgRating ? avgRating.toFixed(1) : '★'} label={avgRating ? t('average_rating') : t('real_reviews')} accent />
                    </dl>
                </div>
            </section>

            {/* ---------- Featured shops ---------- */}
            <section className="site-container py-16 md:py-24">
                <SectionHeading
                    eyebrow={t('verified_partners')}
                    title={t('featured_tire_shops')}
                    description={t('discover_trusted')}
                    action={
                        <Link
                            href="/tire-shops"
                            className="group inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-brand decoration-2 underline-offset-[6px] hover:decoration-ink"
                        >
                            {t('explore_all')}
                            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                    }
                />

                {featuredBusinesses.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {featuredBusinesses.map((shop) => (
                            <ShopCard key={shop.id} shop={shop} />
                        ))}
                    </div>
                ) : (
                    <EmptyState icon={MapPin} title={t('no_featured_shops')} description={t('no_featured_shops_desc')} />
                )}
            </section>

            {/* ---------- How it works ---------- */}
            <section className="border-y border-line bg-white">
                <div className="site-container py-16 md:py-20">
                    <SectionHeading eyebrow={t('how_it_works')} title={t('three_steps_title')} />
                    <ol className="grid gap-6 md:grid-cols-3">
                        {[
                            { icon: Search, title: t('step_search_title'), desc: t('step_search_desc') },
                            { icon: Star, title: t('step_compare_title'), desc: t('step_compare_desc') },
                            { icon: Wrench, title: t('step_go_title'), desc: t('step_go_desc') },
                        ].map(({ icon: Icon, title, desc }, i) => (
                            <li key={title} className="relative rounded-2xl border border-line bg-paper p-6">
                                <span className="absolute top-5 right-6 font-display text-5xl leading-none font-bold text-line">
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-ink text-brand">
                                    <Icon aria-hidden className="size-5" />
                                </span>
                                <h3 className="text-xl font-semibold text-ink uppercase">{title}</h3>
                                <p className="mt-2 leading-relaxed text-ink-soft">{desc}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ---------- Owner CTA ---------- */}
            <section className="site-container py-16 md:py-24">
                <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-12 md:px-14 md:py-16">
                    <div aria-hidden className="absolute -top-24 -right-24 size-72 rounded-full border-[28px] border-ink/10" />
                    <div aria-hidden className="absolute -right-6 -bottom-28 size-56 rounded-full border-[20px] border-ink/10" />

                    <div className="relative grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-center">
                        <div>
                            <h2 className="text-4xl leading-[0.95] font-bold text-ink uppercase md:text-5xl">{t('own_tire_shop')}?</h2>
                            <p className="mt-4 max-w-lg text-lg text-ink/80">{t('join_directory')}</p>
                            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink">
                                {[t('free_to_join'), t('easy_setup'), t('verified_badge_included')].map((item) => (
                                    <li key={item} className="flex items-center gap-1.5">
                                        <Check aria-hidden className="size-4" strokeWidth={3} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-end">
                            <Link
                                href="/register"
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ink px-6 font-semibold text-white transition-colors hover:bg-ink/90"
                            >
                                {t('register_free')}
                                <ArrowRight aria-hidden className="size-4" />
                            </Link>
                            <Link
                                href="/about"
                                className="inline-flex h-12 items-center justify-center px-2 font-semibold text-ink underline underline-offset-4"
                            >
                                {t('learn_how_works')}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </WebsiteLayout>
    );
}

function Stat({ value, label, accent = false }: { value: string; label: string; accent?: boolean }) {
    return (
        <div className="bg-ink/80 px-4 py-5 backdrop-blur-sm lg:px-6 lg:py-6">
            <dd className={`font-display text-3xl leading-none font-bold md:text-4xl ${accent ? 'text-brand' : 'text-white'}`}>{value}</dd>
            <dt className="mt-1.5 text-xs text-white/60 md:text-sm">{label}</dt>
        </div>
    );
}

/**
 * One-tap primary action: get the user's location, then open the directory
 * sorted by distance. Falls back to browsing when location is unavailable.
 */
function NearMeAction() {
    const { t } = useTranslation();
    const { locate, locating, error } = useGeolocation();
    const [navigating, setNavigating] = useState(false);
    const busy = locating || navigating;

    const findNearby = () => {
        locate()
            .then(({ lat, lng }) => {
                setNavigating(true);
                router.get('/tire-shops', { user_lat: lat, user_lng: lng }, { onFinish: () => setNavigating(false) });
            })
            .catch(() => {
                /* message rendered below */
            });
    };

    return (
        <div className="mt-9 animate-rise [animation-delay:180ms]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                    type="button"
                    onClick={findNearby}
                    disabled={busy}
                    aria-busy={busy}
                    className="inline-flex h-16 items-center justify-center gap-3 rounded-2xl bg-brand px-8 text-lg font-bold text-ink shadow-lift transition-[background-color,transform] duration-200 hover:bg-brand-strong active:scale-[0.98] disabled:cursor-wait disabled:opacity-90"
                >
                    {busy ? <Loader2 aria-hidden className="size-6 animate-spin" /> : <LocateFixed aria-hidden className="size-6" />}
                    <span>{busy ? t('finding_nearby_shops') : t('find_shops_near_me')}</span>
                </button>

                <Link
                    href="/tire-shops"
                    className="inline-flex h-16 items-center justify-center gap-2 rounded-2xl px-5 font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                >
                    {t('browse_all_shops')}
                    <ArrowRight aria-hidden className="size-4" />
                </Link>
            </div>

            <p role={error ? 'alert' : undefined} className={`mt-4 text-sm ${error ? 'text-brand' : 'text-white/50'}`}>
                {error === 'denied' ? t('location_denied_hint') : error ? t('location_unavailable') : t('location_privacy_note')}
            </p>
        </div>
    );
}
