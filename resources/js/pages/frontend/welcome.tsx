import { BannerCarousel } from '@/components/BannerCarousel';
import { SEOHead } from '@/components/seo-head';
import { EmptyState } from '@/components/site/empty-state';
import { CountUp, Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { ShopCard } from '@/components/site/shop-card';
import { RoadLine, Tire } from '@/components/site/tire';
import useBusinessSettings from '@/hooks/use-business-settings';
import { useGeolocation } from '@/hooks/use-geolocation';
import WebsiteLayout from '@/layouts/website-layout';
import type { Banner, ShopCard as ShopCardData } from '@/types/site';
import { Link, router } from '@inertiajs/react';
import { ArrowRight, Check, Loader2, LocateFixed, MapPin, Search, ShieldCheck, Star, Wrench } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface WelcomeProps {
    banners: Banner[];
    featuredBusinesses: ShopCardData[];
    stats: { shops: number; provinces: number };
}

export default function Welcome({ banners, featuredBusinesses, stats }: WelcomeProps) {
    const { t } = useTranslation();
    const { businessData } = useBusinessSettings();
    const geo = useGeolocation();
    const [navigating, setNavigating] = useState(false);
    const [revving, setRevving] = useState(false);
    const busy = geo.locating || navigating;
    // Full rows of three only; the rest are one click away in the directory.
    const featured = featuredBusinesses.length > 3 ? featuredBusinesses.slice(0, Math.floor(featuredBusinesses.length / 3) * 3) : featuredBusinesses;

    const shopCount = Number(businessData.statsTireShops) || stats.shops;
    const provinceCount = Number(businessData.statsProvincesCovered) || stats.provinces;
    const avgRating = Number(businessData.statsAverageRating) || null;

    return (
        <WebsiteLayout>
            <SEOHead title={t('find_tire_shops')} description={t('hero_subtitle')} type="website" />

            {/* ---------- Hero ---------- */}
            <section className="relative isolate overflow-hidden bg-ink text-white">
                <div aria-hidden className="absolute inset-0 -z-20 tread-pattern" />

                <div className="relative">
                    <div className="site-container pt-14 md:pt-20 lg:flex lg:min-h-[37rem] lg:items-center lg:pt-0">
                        <div className="relative z-10 lg:w-[54%] lg:py-16">
                            <p className="mb-5 flex animate-rise items-center gap-2 text-sm font-medium text-white/80">
                                <ShieldCheck aria-hidden className="size-4 text-brand" />
                                {t('hero_eyebrow')}
                            </p>
                            <h1 className="text-6xl leading-[0.9] font-bold uppercase sm:text-7xl xl:text-8xl km:text-5xl km:leading-[1.3] xl:km:text-6xl">
                                <span className="block animate-rise [animation-delay:60ms]">{t('hero_title_1')}</span>
                                <span className="block animate-rise text-brand [animation-delay:160ms]">{t('hero_title_2')}</span>
                            </h1>
                            <p className="mt-6 max-w-lg animate-rise text-lg leading-relaxed text-white/75 [animation-delay:240ms]">
                                {t('hero_subtitle')}
                            </p>

                            <NearMeAction geo={geo} busy={busy} onNavigating={setNavigating} onRev={setRevving} />
                        </div>
                    </div>

                    {/* Tire on the amber side: spins while a nearby search is running */}
                    <div className="relative mt-4 h-64 sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-[46%]">
                        <div className="hero-panel absolute inset-0 overflow-hidden bg-brand">
                            {banners.length > 0 && (
                                <div aria-hidden className="absolute inset-0 opacity-25 mix-blend-luminosity">
                                    <BannerCarousel banners={banners} backgroundOnly className="h-full" />
                                </div>
                            )}
                        </div>
                        <Tire
                            enter
                            spinning={busy || revving}
                            className="absolute top-2 left-1/2 -ml-40 w-80 sm:-ml-52 sm:w-[26rem] lg:top-auto lg:bottom-0 lg:left-[10%] lg:ml-0 lg:w-[min(31rem,84%)]"
                        />
                    </div>
                </div>

                {/* Road */}
                <div className="relative z-10 bg-[oklch(0.17_0.01_255)]">
                    <RoadLine moving={busy || revving} />
                    <dl className="site-container grid grid-cols-3 gap-4 py-7 md:py-9">
                        <Stat label={t('verified_shops')}>{shopCount > 0 ? <CountUp value={shopCount} /> : '—'}</Stat>
                        <Stat label={t('provinces_covered')}>
                            <CountUp value={provinceCount} />
                        </Stat>
                        <Stat label={avgRating ? t('average_rating') : t('real_reviews')} accent>
                            {avgRating ? <CountUp value={avgRating} decimals={1} /> : '★'}
                        </Stat>
                    </dl>
                </div>
            </section>

            {/* ---------- Featured shops ---------- */}
            <section className="site-container py-16 md:py-24">
                <SectionHeading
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
                        {featured.map((shop, i) => (
                            <Reveal key={shop.id} index={i % 3} className="h-full">
                                <ShopCard shop={shop} />
                            </Reveal>
                        ))}
                    </div>
                ) : (
                    <EmptyState icon={MapPin} title={t('no_featured_shops')} description={t('no_featured_shops_desc')} />
                )}
            </section>

            {/* ---------- How it works: three stops along one road ---------- */}
            <section className="border-y border-line bg-white">
                <div className="site-container py-16 md:py-24">
                    <SectionHeading title={t('three_steps_title')} />
                    <div className="relative">
                        <Reveal effect="draw" className="absolute top-0 left-0 hidden h-16 w-full rounded-full bg-ink md:block">
                            <RoadLine className="absolute inset-x-8 top-1/2 -translate-y-1/2" />
                        </Reveal>
                        <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
                            {[
                                { icon: Search, title: t('step_search_title'), desc: t('step_search_desc') },
                                { icon: Star, title: t('step_compare_title'), desc: t('step_compare_desc') },
                                { icon: Wrench, title: t('step_go_title'), desc: t('step_go_desc') },
                            ].map(({ icon: Icon, title, desc }, i) => (
                                <li key={title} className="grid grid-cols-[3.5rem_1fr] gap-5 md:block">
                                    <Reveal
                                        effect="pop"
                                        index={i * 2}
                                        className="flex size-14 items-center justify-center rounded-full border-4 border-ink bg-brand text-ink md:ml-8 md:size-16"
                                    >
                                        <Icon aria-hidden className="size-6" strokeWidth={2.25} />
                                    </Reveal>
                                    <Reveal index={i * 2} className="md:mt-7 md:pr-6">
                                        <h3 className="text-3xl leading-none font-bold text-ink uppercase km:leading-normal">
                                            <span className="text-brand-strong">{i + 1}.</span> {title}
                                        </h3>
                                        <p className="mt-3 text-lg leading-relaxed text-ink-soft">{desc}</p>
                                    </Reveal>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </section>

            {/* ---------- Owner CTA ---------- */}
            <section className="relative isolate overflow-hidden bg-brand text-ink">
                <Tire className="absolute -right-28 -bottom-44 -z-10 w-80 lg:-right-24 lg:-bottom-28 lg:w-[28rem] xl:-bottom-32 xl:w-[34rem]" />
                <div className="site-container pt-16 pb-44 lg:py-28">
                    <Reveal className="max-w-xl">
                        <h2 className="text-5xl leading-[0.92] font-bold uppercase md:text-7xl km:text-4xl km:leading-[1.4] md:km:text-5xl">
                            {t('own_tire_shop')}?
                        </h2>
                        <p className="mt-5 max-w-lg text-lg">{t('join_directory')}</p>
                        <ul className="mt-6 flex max-w-lg flex-wrap gap-x-6 gap-y-2 font-medium">
                            {[t('free_to_join'), t('easy_setup'), t('verified_badge_included')].map((item) => (
                                <li key={item} className="flex items-center gap-1.5">
                                    <Check aria-hidden className="size-4" strokeWidth={3} />
                                    {item}
                                </li>
                            ))}
                        </ul>
                        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
                            <Link
                                href="/register"
                                className="group inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-ink px-7 text-lg font-semibold text-white transition-[background-color,scale] duration-150 hover:bg-ink/90 active:scale-[0.97]"
                            >
                                {t('register_free')}
                                <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link href="/about" className="py-2 font-semibold underline underline-offset-4">
                                {t('learn_how_works')}
                            </Link>
                        </div>
                    </Reveal>
                </div>
            </section>
        </WebsiteLayout>
    );
}

function Stat({ label, accent = false, children }: { label: string; accent?: boolean; children: ReactNode }) {
    return (
        <div className="flex flex-col-reverse justify-end gap-1 md:flex-row-reverse md:items-center md:gap-4">
            <dt className="text-sm leading-snug text-white/70 md:max-w-32">{label}</dt>
            <dd className={`font-display text-4xl leading-none font-bold md:text-6xl ${accent ? 'text-brand' : 'text-white'}`}>{children}</dd>
        </div>
    );
}

/**
 * One-tap primary action: get the user's location, then open the directory
 * sorted by distance. Falls back to browsing when location is unavailable.
 */
function NearMeAction({
    geo,
    busy,
    onNavigating,
    onRev,
}: {
    geo: ReturnType<typeof useGeolocation>;
    busy: boolean;
    onNavigating: (on: boolean) => void;
    /** Mouse is over the button: lets the hero tire rev up. */
    onRev: (on: boolean) => void;
}) {
    const { t } = useTranslation();
    const { locate, error } = geo;

    const findNearby = () => {
        locate()
            .then(({ lat, lng }) => {
                onNavigating(true);
                router.get('/tire-shops', { user_lat: lat, user_lng: lng }, { onFinish: () => onNavigating(false) });
            })
            .catch(() => {
                /* message rendered below */
            });
    };

    return (
        <div className="mt-9 animate-rise [animation-delay:300ms]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                    type="button"
                    onClick={findNearby}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && onRev(true)}
                    onPointerLeave={() => onRev(false)}
                    disabled={busy}
                    aria-busy={busy}
                    className="inline-flex h-16 items-center justify-center gap-3 rounded-2xl bg-brand px-8 text-lg font-bold text-ink shadow-lift transition-[background-color,scale] duration-150 hover:bg-brand-strong active:scale-[0.97] disabled:cursor-wait disabled:opacity-90"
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

            <p role={error ? 'alert' : undefined} className={`mt-4 text-sm ${error ? 'text-brand' : 'text-white/65'}`}>
                {error === 'denied' ? t('location_denied_hint') : error ? t('location_unavailable') : t('location_privacy_note')}
            </p>
        </div>
    );
}
