import { AdminPage, StatusPill } from '@/components/admin/admin-page';
import DeleteModal from '@/components/DeleteModal';
import { RatingStars } from '@/components/site/rating-stars';
import { ShopGallery } from '@/components/site/shop-gallery';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatPrice, initials, mapsUrl } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { Head, Link, router } from '@inertiajs/react';
import {
    Check,
    Clock,
    ExternalLink,
    MapPin,
    MessageSquareText,
    Pencil,
    Phone,
    Plus,
    Search,
    Trash2,
    User as UserIcon,
    Wrench,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
    business: {
        id: number;
        slug: string;
        name: string;
        descriptions: string | null;
        images: string[];
        is_vierify: boolean;
        status: boolean;
        address: string;
        latitude: string | null;
        longitude: string | null;
        phone: string | null;
        formatted_hours: string | null;
        source_url: string | null;
        seo_title: string;
        seo_description: string;
        rating: number;
        reviews_count: number;
        created_at: string | null;
        updated_at: string | null;
        owner: { id: number; name: string; email: string; phone: string | null; profile: string | null } | null;
        services: { id: number; name: string; price: string | number | null; currency?: string; descriptions: string | null; status: boolean }[];
        reviews: { id: number; rate: number; comment: string | null; author: string; created_at: string | null }[];
    };
}

export default function BusinessShow({ business: b }: Props) {
    const { t } = useTranslation();
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const hasCoords = Boolean(b.latitude && b.longitude);

    const destroy = () => {
        setDeleting(true);
        router.delete(`/admin/businesses/${b.id}`, { onFinish: () => setDeleting(false) });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('businesses'), href: '/admin/businesses' },
                { title: b.name, href: `/admin/businesses/${b.id}` },
            ]}
        >
            <Head title={b.name} />
            <AdminPage
                eyebrow={t('as_shop')}
                title={b.name}
                action={
                    <>
                        {b.is_vierify ? (
                            <Button
                                variant="outline"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => router.patch(route('businesses.reject', b.id), {}, { preserveScroll: true })}
                            >
                                <X className="size-4" />
                                {t('as_revoke')}
                            </Button>
                        ) : (
                            <Button
                                className="bg-brand text-ink hover:bg-brand-strong"
                                onClick={() => router.patch(route('businesses.verify', b.id), {}, { preserveScroll: true })}
                            >
                                <Check className="size-4" />
                                {t('as_verify')}
                            </Button>
                        )}
                        <Button asChild>
                            <Link href={`/admin/businesses/${b.id}/edit`}>
                                <Pencil className="size-4" />
                                {t('edit')}
                            </Link>
                        </Button>
                    </>
                }
            >
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    {b.is_vierify ? (
                        <StatusPill tone="ok">{t('as_verified')}</StatusPill>
                    ) : (
                        <StatusPill tone="warn">{t('as_pending_review')}</StatusPill>
                    )}
                    {b.status ? <StatusPill tone="ok">{t('as_visible_on_site')}</StatusPill> : <StatusPill tone="muted">{t('as_hidden')}</StatusPill>}
                    {b.reviews_count > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                            <RatingStars value={b.rating} />
                            <span className="font-semibold text-foreground">{b.rating.toFixed(1)}</span>({b.reviews_count})
                        </span>
                    )}
                    {b.is_vierify && b.status && (
                        <a
                            href={`/tire-shops/${b.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium hover:text-foreground"
                        >
                            {t('as_view_on_site')} <ExternalLink className="size-3.5" />
                        </a>
                    )}
                </div>

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="space-y-6">
                        <ShopGallery images={b.images.length ? b.images : [null]} name={b.name} />

                        <Panel icon={MessageSquareText} title={t('as_about')}>
                            <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                {b.descriptions || t('as_no_description_yet')}
                            </p>
                        </Panel>

                        <Panel
                            icon={Wrench}
                            title={t('as_services_count', { count: b.services.length })}
                            action={
                                <Button size="sm" variant="outline" asChild>
                                    <Link href={route('admin.services.create', b.id)}>
                                        <Plus className="size-4" />
                                        {t('as_add')}
                                    </Link>
                                </Button>
                            }
                        >
                            {b.services.length === 0 ? (
                                <Empty text={t('as_no_services_yet')} />
                            ) : (
                                <ul className="divide-y divide-border">
                                    {b.services.map((s) => (
                                        <li key={s.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                                            <div className="min-w-0 flex-1">
                                                <p className="flex items-center gap-2 font-semibold">
                                                    <span className="truncate">{s.name}</span>
                                                    {!s.status && <StatusPill tone="muted">{t('as_hidden')}</StatusPill>}
                                                </p>
                                                {s.descriptions && <p className="truncate text-xs text-muted-foreground">{s.descriptions}</p>}
                                            </div>
                                            <span className="font-display text-lg font-bold tabular-nums">
                                                {formatPrice(s.price, s.currency) ?? '—'}
                                            </span>
                                            <Link
                                                href={route('admin.services.edit', s.id)}
                                                aria-label={t('as_edit_name', { name: s.name })}
                                                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                                            >
                                                <Pencil className="size-4" />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>

                        <Panel icon={MessageSquareText} title={t('as_latest_reviews', { count: b.reviews_count })}>
                            {b.reviews.length === 0 ? (
                                <Empty text={t('as_no_reviews_yet')} />
                            ) : (
                                <ul className="divide-y divide-border">
                                    {b.reviews.map((r) => (
                                        <li key={r.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                                                {initials(r.author)}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <p className="text-sm font-semibold">{r.author}</p>
                                                    <RatingStars value={r.rate} />
                                                </div>
                                                <p className="text-sm text-muted-foreground">{r.comment || t('as_no_comment_dot')}</p>
                                                {r.created_at && <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(r.created_at)}</p>}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                    </div>

                    {/* ---------- Sidebar ---------- */}
                    <aside className="space-y-6">
                        <Panel icon={UserIcon} title={t('as_owner')}>
                            {b.owner ? (
                                <div className="space-y-3">
                                    <Link href={`/admin/users/${b.owner.id}`} className="flex items-center gap-3 hover:underline">
                                        {b.owner.profile ? (
                                            <img
                                                src={getImageUrl(b.owner.profile, 'users')}
                                                alt=""
                                                className="size-10 rounded-full bg-muted object-cover"
                                            />
                                        ) : (
                                            <span className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                                                {initials(b.owner.name)}
                                            </span>
                                        )}
                                        <span className="min-w-0">
                                            <span className="block truncate font-semibold">{b.owner.name}</span>
                                            <span className="block truncate text-xs text-muted-foreground">{b.owner.email}</span>
                                        </span>
                                    </Link>
                                    {b.owner.phone && (
                                        <a href={`tel:${b.owner.phone}`} className="flex items-center gap-2 text-sm font-medium hover:underline">
                                            <Phone className="size-4 text-muted-foreground" />
                                            {b.owner.phone}
                                        </a>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <Empty text={t('as_no_owner')} />
                                    {b.source_url && (
                                        <a
                                            href={b.source_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-2 block text-sm font-medium underline underline-offset-4"
                                        >
                                            {t('as_import_source')}
                                        </a>
                                    )}
                                </>
                            )}
                        </Panel>

                        <Panel icon={MapPin} title={t('as_location_hours')}>
                            <dl className="space-y-3 text-sm">
                                <Info icon={MapPin} label={t('address')}>
                                    {b.address}
                                </Info>
                                <Info icon={Phone} label={t('phone')}>
                                    {b.phone && (
                                        <a href={`tel:${b.phone}`} className="font-medium hover:underline">
                                            {b.phone}
                                        </a>
                                    )}
                                </Info>
                                <Info icon={Clock} label={t('as_opening_hours')}>
                                    {b.formatted_hours}
                                </Info>
                            </dl>
                            {hasCoords && (
                                <Button variant="outline" className="mt-4 w-full" asChild>
                                    <a href={mapsUrl.place(b.latitude!, b.longitude!)} target="_blank" rel="noreferrer">
                                        <MapPin className="size-4" />
                                        {t('as_open_google_maps')}
                                    </a>
                                </Button>
                            )}
                        </Panel>

                        <Panel icon={Search} title={t('as_search_preview')}>
                            <p className="truncate text-xs text-muted-foreground">/tire-shops/{b.slug}</p>
                            <p className="truncate text-base text-[#1a0dab] dark:text-[#8ab4f8]">{b.seo_title}</p>
                            <p className="line-clamp-3 text-sm text-muted-foreground">{b.seo_description}</p>
                            <p className="mt-2 text-xs text-muted-foreground">{t('as_search_preview_hint')}</p>
                        </Panel>

                        <div className="space-y-1 px-1 text-xs text-muted-foreground">
                            {b.created_at && <p>{t('as_created_on', { date: formatDate(b.created_at) })}</p>}
                            {b.updated_at && <p>{t('as_last_updated', { date: formatDate(b.updated_at) })}</p>}
                        </div>

                        <Button
                            variant="ghost"
                            className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteOpen(true)}
                        >
                            <Trash2 className="size-4" />
                            {t('as_delete_shop')}
                        </Button>
                    </aside>
                </div>
            </AdminPage>

            <DeleteModal
                open={deleteOpen}
                setOpen={setDeleteOpen}
                onConfirm={destroy}
                title={t('as_delete_shop')}
                description={t('as_delete_shop_desc')}
                itemName={b.name}
                confirmText={t('tr_move_to_trash')}
                note={t('tr_note_restorable', { days: 30 })}
                processing={deleting}
            />
        </AppLayout>
    );
}

function Panel({ icon: Icon, title, action, children }: { icon: LucideIcon; title: string; action?: ReactNode; children: ReactNode }) {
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

function Info({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
    return (
        <div className="flex gap-3">
            <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="font-medium">{children || <span className="text-muted-foreground">—</span>}</dd>
            </div>
        </div>
    );
}

function Empty({ text }: { text: string }) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{text}</p>;
}
