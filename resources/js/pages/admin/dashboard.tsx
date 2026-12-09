import { RatingStars } from '@/components/site/rating-stars';
import AppLayout from '@/layouts/app-layout';
import { formatDate, initials } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, BadgeCheck, Building2, Check, Clock, Loader2, MapPin, MessageSquareText, Star, Users } from 'lucide-react';
import { useState, type ComponentType, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface Stats {
    shops: number;
    live: number;
    pending: number;
    users: number;
    newUsers: number;
    reviews: number;
    avgRating: number;
}

interface PendingShop {
    id: number;
    name: string;
    image: string | null;
    owner: string | null;
    location: string;
    created_at: string | null;
}

interface RecentReview {
    id: number;
    rate: number;
    comment: string | null;
    author: string;
    shop: string | null;
    shop_slug: string | null;
    created_at: string | null;
}

interface DashboardProps {
    stats: Stats;
    pendingShops: PendingShop[];
    recentReviews: RecentReview[];
    byProvince: { name: string; total: number }[];
}

export default function Dashboard({ stats, pendingShops, recentReviews, byProvince }: DashboardProps) {
    const { t } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [{ title: t('dashboard'), href: '/admin/dashboard' }];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('dashboard')} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-brand-strong uppercase dark:text-brand">{t('as_overview')}</p>
                        <h1 className="font-display text-3xl font-bold uppercase md:text-4xl">{t('dashboard')}</h1>
                    </div>
                    <Link
                        href="/admin/businesses"
                        className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                    >
                        <Building2 aria-hidden className="size-4" />
                        {t('as_manage_shops')}
                    </Link>
                </header>

                {/* ---------- KPIs ---------- */}
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Kpi icon={Building2} label={t('as_total_shops')} value={stats.shops} hint={t('as_live_on_site', { count: stats.live })} />
                    <Kpi
                        icon={Clock}
                        label={t('as_waiting_approval')}
                        value={stats.pending}
                        hint={stats.pending ? t('as_needs_review') : t('as_all_caught_up')}
                        tone={stats.pending ? 'warn' : 'ok'}
                    />
                    <Kpi icon={Users} label={t('users')} value={stats.users} hint={t('as_new_this_month', { count: stats.newUsers })} />
                    <Kpi
                        icon={Star}
                        label={t('reviews')}
                        value={stats.reviews}
                        hint={stats.reviews ? t('as_avg_rating', { value: stats.avgRating.toFixed(1) }) : t('as_no_reviews_yet')}
                    />
                </section>

                <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
                    {/* ---------- Approval queue ---------- */}
                    <Panel
                        title={t('as_approval_queue')}
                        icon={BadgeCheck}
                        action={
                            <Link
                                href="/admin/businesses"
                                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                            >
                                {t('as_view_all')} <ArrowRight aria-hidden className="size-3.5" />
                            </Link>
                        }
                    >
                        {pendingShops.length === 0 ? (
                            <Empty icon={Check} text={t('as_no_pending_shops')} />
                        ) : (
                            <ul className="divide-y divide-border">
                                {pendingShops.map((shop) => (
                                    <PendingRow key={shop.id} shop={shop} />
                                ))}
                            </ul>
                        )}
                    </Panel>

                    {/* ---------- Shops by province ---------- */}
                    <Panel title={t('as_live_by_province')} icon={MapPin}>
                        {byProvince.length === 0 ? <Empty icon={MapPin} text={t('as_no_live_shops')} /> : <ProvinceBars rows={byProvince} />}
                    </Panel>
                </div>

                {/* ---------- Recent reviews ---------- */}
                <Panel title={t('as_recent_reviews')} icon={MessageSquareText}>
                    {recentReviews.length === 0 ? (
                        <Empty icon={MessageSquareText} text={t('as_no_reviews_yet')} />
                    ) : (
                        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                            {recentReviews.map((review) => (
                                <ReviewCard key={review.id} review={review} />
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </AppLayout>
    );
}

function Kpi({
    icon: Icon,
    label,
    value,
    hint,
    tone = 'neutral',
}: {
    icon: ComponentType<{ className?: string }>;
    label: string;
    value: number;
    hint: string;
    tone?: 'neutral' | 'warn' | 'ok';
}) {
    const hintTone = tone === 'warn' ? 'text-brand-strong dark:text-brand' : tone === 'ok' ? 'text-go' : 'text-muted-foreground';

    return (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5">
            {tone === 'warn' && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-brand" />}
            <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground">
                    <Icon className="size-4" />
                </span>
            </div>
            <p className="mt-3 font-display text-4xl leading-none font-bold">{value.toLocaleString()}</p>
            <p className={`mt-2 text-sm font-medium ${hintTone}`}>{hint}</p>
        </div>
    );
}

function Panel({
    title,
    icon: Icon,
    action,
    children,
}: {
    title: string;
    icon: ComponentType<{ className?: string }>;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-border bg-card">
            <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
                    <Icon className="size-4 text-brand-strong dark:text-brand" />
                    {title}
                </h2>
                {action}
            </header>
            <div className="p-5">{children}</div>
        </section>
    );
}

function Empty({ icon: Icon, text }: { icon: ComponentType<{ className?: string }>; text: string }) {
    return (
        <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted">
                <Icon className="size-5" />
            </span>
            {text}
        </div>
    );
}

function PendingRow({ shop }: { shop: PendingShop }) {
    const { t } = useTranslation();
    const [busy, setBusy] = useState(false);

    const verify = () =>
        router.patch(
            `/admin/businesses/${shop.id}/verify`,
            {},
            { preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false) },
        );

    return (
        <li className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            <img src={getImageUrl(shop.image, 'businesses')} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg bg-muted object-cover" />
            <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{shop.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                    {[shop.owner, shop.location, shop.created_at && formatDate(shop.created_at)].filter(Boolean).join(' · ')}
                </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
                <Link
                    href={`/admin/businesses/${shop.id}`}
                    className="hidden h-9 items-center rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted sm:inline-flex"
                >
                    {t('as_review_btn')}
                </Link>
                <button
                    type="button"
                    onClick={verify}
                    disabled={busy}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-sm font-semibold text-ink transition-colors hover:bg-brand-strong disabled:opacity-70"
                >
                    {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Check aria-hidden className="size-4" />}
                    {t('as_verify')}
                </button>
            </div>
        </li>
    );
}

function ProvinceBars({ rows }: { rows: { name: string; total: number }[] }) {
    const max = Math.max(...rows.map((r) => r.total), 1);

    return (
        <ul className="space-y-4">
            {rows.map((row) => (
                <li key={row.name}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                        <span className="truncate font-medium">{row.name}</span>
                        <span className="font-display text-base font-bold tabular-nums">{row.total}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${(row.total / max) * 100}%` }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}

function ReviewCard({ review }: { review: RecentReview }) {
    const { t } = useTranslation();
    return (
        <li className="flex flex-col gap-3 rounded-xl border border-border p-4">
            <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {initials(review.author)}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{review.author}</p>
                        {review.created_at && <p className="text-xs text-muted-foreground">{formatDate(review.created_at)}</p>}
                    </div>
                </div>
                <RatingStars value={review.rate} />
            </div>
            <p className="line-clamp-3 text-sm text-muted-foreground">{review.comment || t('as_no_comment_dot')}</p>
            {review.shop && (
                <a
                    href={review.shop_slug ? `/tire-shops/${review.shop_slug}` : '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-auto truncate text-xs font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4"
                >
                    {review.shop}
                </a>
            )}
        </li>
    );
}
