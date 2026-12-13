import ReviewForm from '@/components/ReviewForm';
import LoginRequiredModal from '@/components/modals/LoginRequiredModal';
import { SEOHead } from '@/components/seo-head';
import { RatingStars } from '@/components/site/rating-stars';
import { Reveal } from '@/components/site/reveal';
import { ShopCard } from '@/components/site/shop-card';
import { ShopGallery } from '@/components/site/shop-gallery';
import { useExchangeRate } from '@/hooks/use-exchange-rate';
import WebsiteLayout from '@/layouts/website-layout';
import { convertedPrice, formatDate, formatPrice, initials, isOpenNow, mapsUrl } from '@/lib/format';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';
import type { ShopCard as ShopCardData, ShopDetail, ShopReview } from '@/types/site';
import { Link, usePage } from '@inertiajs/react';
import { BadgeCheck, ChevronRight, Clock, ExternalLink, MapPin, MessageSquareText, Navigation, Phone, Share2, Wrench } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ShowProps {
    business: ShopDetail;
    nearbyBusinesses: ShopCardData[];
}

export default function ShopShow({ business: shop, nearbyBusinesses }: ShowProps) {
    const rate = useExchangeRate();
    const { t, i18n } = useTranslation();
    const { props, url } = usePage<SharedData>();
    const isAuthed = Boolean(props.auth?.user);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [loginOpen, setLoginOpen] = useState(false);

    const hasCoords = Boolean(shop.latitude && shop.longitude);
    const openNow = isOpenNow(shop.opening_time, shop.closing_time);

    const writeReview = () => (isAuthed ? setReviewOpen(true) : setLoginOpen(true));

    const share = async () => {
        const data = { title: shop.name, url: window.location.href };
        try {
            if (navigator.share) {
                await navigator.share(data);
            } else {
                await navigator.clipboard.writeText(data.url);
                toast.success(t('link_copied'));
            }
        } catch {
            /* user cancelled */
        }
    };

    return (
        <WebsiteLayout>
            <SEOHead
                title={shop.seo.title || shop.name}
                description={shop.seo.description || shop.descriptions || `${shop.name} — ${shop.address}`}
                image={shop.seo.image || shop.image}
                keywords={shop.seo.keywords ?? [shop.name, shop.address, 'tire shop']}
                type="business.business"
            />

            <div className="site-container pt-6 pb-28 md:pt-8 lg:pb-20">
                {/* Breadcrumb */}
                <nav aria-label={t('au_breadcrumb')} className="mb-6 flex items-center gap-1.5 text-sm text-ink-muted">
                    <Link href="/tire-shops" className="hover:text-ink">
                        {t('find_tire_shops')}
                    </Link>
                    <ChevronRight aria-hidden className="size-3.5" />
                    <span className="truncate text-ink" aria-current="page">
                        {shop.name}
                    </span>
                </nav>

                {/* ---------- Header ---------- */}
                <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
                    <ShopGallery images={shop.images?.length ? shop.images : [shop.image]} name={shop.name} />

                    <div className="flex animate-rise flex-col rounded-2xl border border-line bg-white p-6 shadow-card [animation-delay:80ms] md:p-7">
                        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-go/10 px-2.5 py-1 text-xs font-semibold text-go">
                            <BadgeCheck aria-hidden className="size-3.5" />
                            {t('verified')}
                        </span>
                        <h1 className="mt-3 text-4xl leading-[0.95] font-bold text-ink uppercase md:text-5xl">{shop.name}</h1>

                        <div className="mt-3 flex items-center gap-2 text-sm">
                            {shop.reviews_count > 0 ? (
                                <>
                                    <RatingStars value={shop.rating} size="md" />
                                    <span className="font-semibold text-ink">{shop.rating.toFixed(1)}</span>
                                    <a href="#reviews" className="text-ink-muted underline-offset-2 hover:underline">
                                        {t('reviews_count', { count: shop.reviews_count })}
                                    </a>
                                </>
                            ) : (
                                <span className="text-ink-muted">{t('no_reviews_yet')}</span>
                            )}
                        </div>

                        <dl className="mt-6 space-y-3 text-sm">
                            {shop.address && (
                                <InfoRow icon={MapPin} label={t('address')}>
                                    {shop.address}
                                </InfoRow>
                            )}
                            {shop.formatted_hours && (
                                <InfoRow icon={Clock} label={t('business_hours')}>
                                    <span className="flex flex-wrap items-center gap-2">
                                        {shop.formatted_hours}
                                        {openNow !== null && (
                                            <span
                                                className={cn(
                                                    'rounded px-1.5 py-0.5 text-xs font-semibold',
                                                    openNow ? 'bg-go/10 text-go' : 'bg-destructive/10 text-destructive',
                                                )}
                                            >
                                                {openNow ? t('open_now') : t('closed_now')}
                                            </span>
                                        )}
                                    </span>
                                </InfoRow>
                            )}
                            {shop.phone && (
                                <InfoRow icon={Phone} label={t('phone')}>
                                    <a href={`tel:${shop.phone}`} className="font-medium text-ink hover:underline">
                                        {shop.phone}
                                    </a>
                                </InfoRow>
                            )}
                        </dl>

                        <div className="mt-auto hidden gap-2 pt-7 lg:grid lg:grid-cols-[1fr_1fr_auto]">
                            <CallButton phone={shop.phone} />
                            <DirectionsButton shop={shop} disabled={!hasCoords} />
                            <button
                                type="button"
                                onClick={share}
                                aria-label={t('share')}
                                className="inline-flex size-12 items-center justify-center rounded-xl border border-line text-ink transition-colors hover:bg-paper"
                            >
                                <Share2 aria-hidden className="size-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* ---------- Body ---------- */}
                <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
                    <div className="space-y-8">
                        {shop.descriptions && (
                            <Panel title={t('about_shop')}>
                                <p className="leading-relaxed whitespace-pre-line text-ink-soft">{shop.descriptions}</p>
                            </Panel>
                        )}

                        <Panel title={t('services_pricing')} icon={Wrench}>
                            {shop.services.length > 0 ? (
                                <ul className="divide-y divide-line">
                                    {shop.services.map((s) => (
                                        <li key={s.id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                                            <div>
                                                <p className="font-semibold text-ink">{s.name}</p>
                                                {s.descriptions && <p className="mt-0.5 text-sm text-ink-soft">{s.descriptions}</p>}
                                            </div>
                                            {formatPrice(s.price, s.currency) && (
                                                <span className="shrink-0 text-right">
                                                    <span className="block font-display text-xl font-bold text-ink">
                                                        {formatPrice(s.price, s.currency)}
                                                    </span>
                                                    <span className="block text-xs text-ink-muted tabular-nums">
                                                        {convertedPrice(s.price, s.currency, rate)}
                                                    </span>
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-ink-muted">{t('no_services_listed')}</p>
                            )}
                        </Panel>

                        <Reviews shop={shop} onWrite={writeReview} locale={i18n.language} />
                    </div>

                    <aside className="space-y-8">
                        {hasCoords && (
                            <Panel title={t('location')} icon={MapPin}>
                                <a
                                    href={mapsUrl.place(shop.latitude!, shop.longitude!)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group relative flex h-44 flex-col items-center justify-center overflow-hidden rounded-xl bg-paper-deep tread-pattern text-center"
                                >
                                    <span className="relative flex size-12 items-center justify-center rounded-full bg-ink text-brand transition-transform group-hover:scale-110">
                                        <span aria-hidden className="pin-ping absolute inset-0 rounded-full border-2 border-brand-strong opacity-0" />
                                        <MapPin aria-hidden className="size-5" />
                                    </span>
                                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-ink">
                                        {t('open_in_google_maps')}
                                        <ExternalLink aria-hidden className="size-3.5" />
                                    </span>
                                </a>
                                <p className="mt-3 text-sm text-ink-soft">{shop.address}</p>
                            </Panel>
                        )}

                        {shop.source_url && (
                            <p className="text-sm text-ink-muted">
                                {t('listing_source')}{' '}
                                <a
                                    href={shop.source_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline underline-offset-2 hover:text-ink"
                                >
                                    {shop.source_url.includes('openstreetmap.org')
                                        ? '© OpenStreetMap contributors'
                                        : new URL(shop.source_url).hostname}
                                </a>
                            </p>
                        )}

                        {shop.owner_name && (
                            <Panel title={t('business_owner')}>
                                <div className="flex items-center gap-3">
                                    <span className="flex size-11 items-center justify-center rounded-full bg-ink font-display text-lg font-bold text-brand">
                                        {initials(shop.owner_name)}
                                    </span>
                                    <div>
                                        <p className="font-semibold text-ink">{shop.owner_name}</p>
                                        {shop.phone && (
                                            <a href={`tel:${shop.phone}`} className="text-sm text-ink-soft hover:underline">
                                                {shop.phone}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </Panel>
                        )}
                    </aside>
                </div>

                {nearbyBusinesses.length > 0 && (
                    <section className="mt-16">
                        <h2 className="mb-6 text-3xl font-bold text-ink uppercase">
                            {shop.district ? t('more_shops_in', { place: shop.district }) : t('more_shops_nearby')}
                        </h2>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {nearbyBusinesses.map((s, i) => (
                                <Reveal key={s.id} index={i % 3} className="h-full">
                                    <ShopCard shop={s} />
                                </Reveal>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Mobile sticky actions */}
            <div className="site-actions fixed inset-x-0 bottom-15 z-20 border-t border-line bg-white/95 px-3 pt-2 pb-5 backdrop-blur-md lg:hidden">
                <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
                    <CallButton phone={shop.phone} />
                    <DirectionsButton shop={shop} disabled={!hasCoords} />
                </div>
            </div>

            <ReviewForm isOpen={reviewOpen} onClose={() => setReviewOpen(false)} businessId={shop.id} businessName={shop.name} />
            <LoginRequiredModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} action={t('write_review').toLowerCase()} redirectUrl={url} />
        </WebsiteLayout>
    );
}

/* ---------- Small building blocks ---------- */

function Panel({ title, icon: Icon, children, id }: { title: string; icon?: typeof MapPin; children: React.ReactNode; id?: string }) {
    return (
        <section id={id} className="scroll-mt-24">
            <Reveal className="rounded-2xl border border-line bg-white p-6 md:p-7">
                <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold text-ink uppercase">
                    {Icon && <Icon aria-hidden className="size-5 text-brand-strong" />}
                    {title}
                </h2>
                {children}
            </Reveal>
        </section>
    );
}

function InfoRow({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: React.ReactNode }) {
    return (
        <div className="flex gap-3">
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-muted" />
            <div>
                <dt className="sr-only">{label}</dt>
                <dd className="text-ink-soft">{children}</dd>
            </div>
        </div>
    );
}

function CallButton({ phone }: { phone: string | null }) {
    const { t } = useTranslation();
    const cls = 'inline-flex h-12 items-center justify-center gap-2 rounded-xl font-semibold transition-colors';

    if (!phone) {
        return (
            <span className={cn(cls, 'cursor-not-allowed bg-paper-deep text-ink-muted')} aria-disabled>
                <Phone aria-hidden className="size-4" />
                {t('no_phone')}
            </span>
        );
    }
    return (
        <a href={`tel:${phone}`} className={cn(cls, 'bg-brand text-ink hover:bg-brand-strong')}>
            <Phone aria-hidden className="size-4" />
            {t('call_now')}
        </a>
    );
}

function DirectionsButton({ shop, disabled }: { shop: ShopDetail; disabled: boolean }) {
    const { t } = useTranslation();
    const cls = 'inline-flex h-12 items-center justify-center gap-2 rounded-xl font-semibold transition-colors';

    if (disabled) {
        return (
            <span className={cn(cls, 'cursor-not-allowed bg-paper-deep text-ink-muted')} aria-disabled>
                <Navigation aria-hidden className="size-4" />
                {t('get_directions')}
            </span>
        );
    }
    return (
        <a
            href={mapsUrl.directions(shop.latitude!, shop.longitude!)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(cls, 'bg-ink text-white hover:bg-ink/90')}
        >
            <Navigation aria-hidden className="size-4" />
            {t('get_directions')}
        </a>
    );
}

function Reviews({ shop, onWrite, locale }: { shop: ShopDetail; onWrite: () => void; locale: string }) {
    const { t } = useTranslation();
    const [extra, setExtra] = useState<ShopReview[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);

    const reviews = [...shop.reviews, ...extra];
    const canLoadMore = reviews.length < shop.reviews_count;

    // Page 1 of the API = the 10 already rendered, so continue from page 2.
    const loadMore = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/businesses/${shop.id}/reviews?page=${page + 1}`, { headers: { Accept: 'application/json' } });
            const json = await res.json();
            const seen = new Set(reviews.map((r) => r.id));
            const rows: ShopReview[] = (json.data ?? [])
                .filter((r: { id: number }) => !seen.has(r.id))
                .map((r: { id: number; rate: number | string; comment: string | null; created_at: string; user_name: string | null }) => ({
                    id: r.id,
                    rate: Number(r.rate),
                    comment: r.comment,
                    created_at: r.created_at,
                    author: r.user_name,
                }));
            setExtra((prev) => [...prev, ...rows]);
            setPage((p) => p + 1);
        } catch {
            toast.error(t('something_went_wrong'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Panel title={t('customer_reviews')} icon={MessageSquareText} id="reviews">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-paper p-4">
                <div className="flex items-center gap-3">
                    <span className="font-display text-5xl leading-none font-bold text-ink">
                        {shop.reviews_count > 0 ? shop.rating.toFixed(1) : '–'}
                    </span>
                    <div>
                        <RatingStars value={shop.rating} />
                        <p className="mt-1 text-sm text-ink-muted">{t('reviews_count', { count: shop.reviews_count })}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onWrite}
                    className="inline-flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-ink/90"
                >
                    {t('write_review')}
                </button>
            </div>

            {reviews.length === 0 ? (
                <p className="py-6 text-center text-ink-muted">{t('be_first_review', { name: shop.name })}</p>
            ) : (
                <ul className="space-y-5">
                    {reviews.map((r) => (
                        <li key={r.id} className="flex gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper-deep text-sm font-semibold text-ink-soft">
                                {initials(r.author ?? '?')}
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                    <span className="font-semibold text-ink">{r.author ?? t('anonymous')}</span>
                                    <RatingStars value={r.rate} />
                                    <span className="text-xs text-ink-muted">{formatDate(r.created_at, locale)}</span>
                                </div>
                                {r.comment && <p className="mt-1 leading-relaxed text-ink-soft">{r.comment}</p>}
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {canLoadMore && (
                <button
                    type="button"
                    onClick={loadMore}
                    disabled={loading}
                    className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-lg border border-line text-sm font-semibold text-ink hover:bg-paper disabled:opacity-60"
                >
                    {loading ? t('loading') : t('show_more_reviews')}
                </button>
            )}
        </Panel>
    );
}
