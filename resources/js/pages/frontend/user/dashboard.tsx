import DeleteModal from '@/components/DeleteModal';
import { EmptyState } from '@/components/site/empty-state';
import { PageHero } from '@/components/site/page-hero';
import { RatingStars } from '@/components/site/rating-stars';
import { ShopImage } from '@/components/site/shop-image';
import { Button } from '@/components/ui/button';
import { useExchangeRate } from '@/hooks/use-exchange-rate';
import WebsiteLayout from '@/layouts/website-layout';
import { convertedPrice, formatDate, formatPrice } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { cn } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import { CheckCircle2, Circle, Clock3, ExternalLink, Images, MapPin, MessageSquare, Pencil, Plus, Star, Store, Trash2, Wrench } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface Service {
    id: number;
    name: string;
    price: string | number | null;
    currency?: string;
    descriptions: string | null;
    status: boolean;
}

interface OwnerShop {
    id: number;
    slug: string;
    name: string;
    descriptions: string | null;
    cover: string | null;
    is_vierify: boolean;
    status: boolean;
    address: string;
    rating: number;
    reviews_count: number;
    photos_count: number;
    updated_at: string | null;
    services: Service[];
    reviews: { id: number; rate: number; comment: string | null; author: string; created_at: string | null }[];
    checklist: Record<'photos' | 'description' | 'map' | 'hours' | 'services', boolean>;
}

export default function OwnerDashboard({ business }: { business: OwnerShop | null }) {
    const { t } = useTranslation();

    if (!business) {
        return (
            <WebsiteLayout>
                <Head title={t('od_title')} />
                <PageHero compact title={t('od_title')} />
                <div className="site-container py-12">
                    <EmptyState icon={Store} title={t('od_empty_title')} description={t('od_empty_body')}>
                        <Button asChild size="lg" className="mt-6 bg-brand text-ink hover:bg-brand-strong">
                            <Link href="/create-business">
                                <Plus className="size-4" />
                                {t('list_your_shop')}
                            </Link>
                        </Button>
                    </EmptyState>
                </div>
            </WebsiteLayout>
        );
    }

    const live = business.is_vierify && business.status;
    const steps = [
        { key: 'photos', label: t('od_step_photos'), href: `/businesses/${business.slug}/edit` },
        { key: 'description', label: t('od_step_description'), href: `/businesses/${business.slug}/edit` },
        { key: 'map', label: t('od_step_map'), href: `/businesses/${business.slug}/edit` },
        { key: 'hours', label: t('od_step_hours'), href: `/businesses/${business.slug}/edit` },
        { key: 'services', label: t('od_step_services'), href: `/businesses/${business.slug}/services/create` },
    ] as const;
    const done = steps.filter((s) => business.checklist[s.key]).length;

    return (
        <WebsiteLayout>
            <Head title={t('od_title')} />
            <PageHero compact title={business.name} />

            <div className="site-container space-y-6 py-8">
                {/* ---------- Status ---------- */}
                <div
                    className={cn(
                        'flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between',
                        live ? 'border-go/30 bg-go/10' : 'border-brand/40 bg-brand-soft',
                    )}
                >
                    <div className="flex items-start gap-3">
                        {live ? (
                            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-go" />
                        ) : (
                            <Clock3 className="mt-0.5 size-5 shrink-0 text-brand-strong" />
                        )}
                        <div>
                            <p className="font-semibold text-ink">{live ? t('od_live') : t('od_pending')}</p>
                            <p className="text-sm text-ink-soft">{live ? t('od_live_hint') : t('od_pending_hint')}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {live && (
                            <Button asChild variant="outline" className="bg-white">
                                <Link href={`/tire-shops/${business.slug}`}>
                                    <ExternalLink className="size-4" />
                                    {t('od_view_public')}
                                </Link>
                            </Button>
                        )}
                        <Button asChild className="bg-ink text-white hover:bg-ink/90">
                            <Link href={`/businesses/${business.slug}/edit`}>
                                <Pencil className="size-4" />
                                {t('od_edit_shop')}
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* ---------- Numbers ---------- */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <Stat icon={Star} label={t('od_rating')} value={business.reviews_count ? business.rating.toFixed(1) : '—'} />
                    <Stat icon={MessageSquare} label={t('od_reviews')} value={business.reviews_count} />
                    <Stat icon={Wrench} label={t('od_services')} value={business.services.length} />
                    <Stat icon={Images} label={t('od_photos')} value={business.photos_count} />
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="min-w-0 space-y-6">
                        {/* ---------- Services ---------- */}
                        <Panel
                            title={t('od_services')}
                            action={
                                <Button asChild size="sm" className="bg-brand text-ink hover:bg-brand-strong">
                                    <Link href={`/businesses/${business.slug}/services/create`}>
                                        <Plus className="size-4" />
                                        {t('od_add_service')}
                                    </Link>
                                </Button>
                            }
                        >
                            {business.services.length === 0 ? (
                                <p className="py-6 text-center text-sm text-ink-soft">{t('od_no_services')}</p>
                            ) : (
                                <ul className="divide-y divide-line">
                                    {business.services.map((s) => (
                                        <ServiceRow key={s.id} service={s} slug={business.slug} />
                                    ))}
                                </ul>
                            )}
                        </Panel>

                        {/* ---------- Reviews ---------- */}
                        <Panel title={t('od_latest_reviews')}>
                            {business.reviews.length === 0 ? (
                                <p className="py-6 text-center text-sm text-ink-soft">{t('od_no_reviews')}</p>
                            ) : (
                                <ul className="divide-y divide-line">
                                    {business.reviews.map((r) => (
                                        <li key={r.id} className="py-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-sm font-semibold text-ink">{r.author}</span>
                                                <span className="text-xs text-ink-soft">{formatDate(r.created_at ?? '')}</span>
                                            </div>
                                            <RatingStars value={r.rate} className="mt-1" />
                                            {r.comment && <p className="mt-1 text-sm text-ink-soft">{r.comment}</p>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                    </div>

                    <aside className="min-w-0 space-y-6">
                        {/* ---------- Shop card ---------- */}
                        <div className="overflow-hidden rounded-2xl border border-line bg-white">
                            <ShopImage
                                src={business.cover ? getImageUrl(business.cover, 'businesses') : null}
                                alt={business.name}
                                className="aspect-[16/10] w-full object-cover"
                            />
                            <div className="space-y-1 p-4">
                                <p className="font-display text-xl font-bold text-ink uppercase">{business.name}</p>
                                {business.address && (
                                    <p className="flex items-center gap-1.5 text-sm text-ink-soft">
                                        <MapPin className="size-3.5" />
                                        {business.address}
                                    </p>
                                )}
                                {business.updated_at && (
                                    <p className="text-xs text-ink-soft">{t('od_updated', { date: formatDate(business.updated_at) })}</p>
                                )}
                            </div>
                        </div>

                        {/* ---------- Checklist ---------- */}
                        <Panel title={t('od_checklist')}>
                            <div className="mb-3 flex items-center gap-3">
                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-paper-deep">
                                    <div
                                        className="h-full rounded-full bg-go transition-[width]"
                                        style={{ width: `${(done / steps.length) * 100}%` }}
                                    />
                                </div>
                                <span className="text-sm font-semibold text-ink tabular-nums">
                                    {done}/{steps.length}
                                </span>
                            </div>
                            <ul className="space-y-1">
                                {steps.map((s) => {
                                    const ok = business.checklist[s.key];
                                    return (
                                        <li key={s.key}>
                                            <Link
                                                href={s.href}
                                                className={cn(
                                                    'flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-paper-deep',
                                                    ok ? 'text-ink-soft line-through' : 'font-medium text-ink',
                                                )}
                                            >
                                                {ok ? (
                                                    <CheckCircle2 className="size-4 shrink-0 text-go" />
                                                ) : (
                                                    <Circle className="size-4 shrink-0 text-line" />
                                                )}
                                                {s.label}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                            <p className="mt-3 text-xs text-ink-soft">{t('od_checklist_hint')}</p>
                        </Panel>
                    </aside>
                </div>
            </div>
        </WebsiteLayout>
    );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Star; label: string; value: ReactNode }) {
    return (
        <div className="rounded-2xl border border-line bg-white p-4">
            <Icon className="size-4 text-brand-strong" />
            <p className="mt-2 font-display text-3xl leading-none font-bold text-ink">{value}</p>
            <p className="mt-1 text-xs font-semibold tracking-wider text-ink-soft uppercase">{label}</p>
        </div>
    );
}

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
    return (
        <section className="rounded-2xl border border-line bg-white">
            <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                <h2 className="font-display text-lg font-bold tracking-wide text-ink uppercase">{title}</h2>
                {action}
            </header>
            <div className="px-5 py-2">{children}</div>
        </section>
    );
}

function ServiceRow({ service, slug }: { service: Service; slug: string }) {
    const { t } = useTranslation();
    const [confirm, setConfirm] = useState(false);
    const [busy, setBusy] = useState(false);
    const rate = useExchangeRate();
    const price = formatPrice(service.price, service.currency) ?? '—';
    const converted = convertedPrice(service.price, service.currency, rate);

    return (
        <li className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-semibold text-ink">
                    <span className="truncate">{service.name}</span>
                    {!service.status && (
                        <span className="rounded-full bg-paper-deep px-2 py-0.5 text-[11px] font-semibold text-ink-soft">{t('od_hidden')}</span>
                    )}
                </p>
                {service.descriptions && <p className="truncate text-xs text-ink-soft">{service.descriptions}</p>}
            </div>
            <span className="text-right">
                <span className="block font-display text-lg font-bold text-ink tabular-nums">{price}</span>
                {converted && <span className="block text-[11px] text-ink-soft tabular-nums">{converted}</span>}
            </span>
            <div className="flex">
                <Link
                    href={`/businesses/${slug}/services/${service.id}/edit`}
                    aria-label={t('od_edit')}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-ink-soft hover:bg-paper-deep hover:text-ink"
                >
                    <Pencil className="size-4" />
                </Link>
                <button
                    type="button"
                    onClick={() => setConfirm(true)}
                    aria-label={t('od_delete')}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-ink-soft hover:bg-red-50 hover:text-red-600"
                >
                    <Trash2 className="size-4" />
                </button>
            </div>
            <DeleteModal
                open={confirm}
                setOpen={setConfirm}
                onConfirm={() => {
                    setBusy(true);
                    router.delete(`/businesses/${slug}/services/${service.id}`, {
                        preserveScroll: true,
                        onFinish: () => {
                            setBusy(false);
                            setConfirm(false);
                        },
                    });
                }}
                title={t('od_delete_service')}
                description={t('od_delete_service_body')}
                itemName={service.name}
                confirmText={t('od_delete')}
                processing={busy}
            />
        </li>
    );
}
