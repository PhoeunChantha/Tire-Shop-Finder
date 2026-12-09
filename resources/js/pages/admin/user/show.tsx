import { AdminPage, StatusPill } from '@/components/admin/admin-page';
import { RatingStars } from '@/components/site/rating-stars';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDate, initials } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { Head, Link } from '@inertiajs/react';
import { Building2, Calendar, ImageIcon, Mail, MapPin, MessageSquareText, Pencil, Phone, ShieldCheck, type LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface UserDetail {
    id: number;
    name: string;
    full_name: string | null;
    email: string;
    phone: string | null;
    address: string | null;
    dob: string | null;
    profile: string | null;
    status: boolean;
    provider: string | null;
    email_verified_at: string | null;
    created_at: string | null;
    roles: string[];
}

interface Props {
    user: UserDetail;
    businesses: { id: number; name: string; image: string | null; is_vierify: boolean; created_at: string | null }[];
    reviews: { id: number; rate: number; comment: string | null; shop: string | null; shop_slug: string | null; created_at: string | null }[];
}

export default function UserShow({ user, businesses, reviews }: Props) {
    const { t } = useTranslation();
    return (
        <AppLayout
            breadcrumbs={[
                { title: t('users'), href: '/admin/users' },
                { title: user.name, href: `/admin/users/${user.id}` },
            ]}
        >
            <Head title={user.name} />
            <AdminPage
                eyebrow={t('ap_user')}
                title={user.name}
                action={
                    <Button asChild>
                        <Link href={`/admin/users/${user.id}/edit`}>
                            <Pencil className="size-4" />
                            {t('ap_edit_user')}
                        </Link>
                    </Button>
                }
            >
                <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
                    {/* ---------- Profile ---------- */}
                    <section className="rounded-2xl border border-border bg-card p-5">
                        <div className="flex items-center gap-4">
                            {user.profile ? (
                                <img src={getImageUrl(user.profile, 'users')} alt="" className="size-16 rounded-full bg-muted object-cover" />
                            ) : (
                                <span className="flex size-16 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                                    {initials(user.name)}
                                </span>
                            )}
                            <div className="min-w-0">
                                <p className="truncate font-display text-xl font-bold uppercase">{user.name}</p>
                                {user.full_name && <p className="truncate text-sm text-muted-foreground">{user.full_name}</p>}
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                            {user.roles.length ? (
                                user.roles.map((role) => (
                                    <span key={role} className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold capitalize">
                                        {role}
                                    </span>
                                ))
                            ) : (
                                <span className="text-xs text-muted-foreground">{t('ap_no_role')}</span>
                            )}
                            {user.email_verified_at ? (
                                <StatusPill tone="ok">{t('ap_email_verified')}</StatusPill>
                            ) : (
                                <StatusPill tone="muted">{t('ap_unverified')}</StatusPill>
                            )}
                            {!user.status && <StatusPill tone="danger">{t('ap_disabled')}</StatusPill>}
                        </div>

                        <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
                            <Info icon={Mail} label={t('ap_email')}>
                                <a href={`mailto:${user.email}`} className="break-all hover:underline">
                                    {user.email}
                                </a>
                            </Info>
                            <Info icon={Phone} label={t('ap_phone')}>
                                {user.phone ? (
                                    <a href={`tel:${user.phone}`} className="hover:underline">
                                        {user.phone}
                                    </a>
                                ) : null}
                            </Info>
                            <Info icon={MapPin} label={t('ap_address')}>
                                {user.address}
                            </Info>
                            <Info icon={Calendar} label={t('ap_date_of_birth')}>
                                {user.dob && formatDate(user.dob)}
                            </Info>
                            <Info icon={ShieldCheck} label={t('ap_sign_in')}>
                                {user.provider ? <span className="capitalize">{user.provider}</span> : t('ap_email_password')}
                            </Info>
                            <Info icon={Calendar} label={t('ap_joined')}>
                                {user.created_at && formatDate(user.created_at)}
                            </Info>
                        </dl>
                    </section>

                    <div className="space-y-6">
                        {/* ---------- Shops ---------- */}
                        <Panel icon={Building2} title={t('ap_shops_count', { count: businesses.length })}>
                            {businesses.length === 0 ? (
                                <Empty text={t('ap_user_no_shops')} />
                            ) : (
                                <ul className="divide-y divide-border">
                                    {businesses.map((b) => (
                                        <li key={b.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                                            {b.image ? (
                                                <img
                                                    src={getImageUrl(b.image, 'businesses')}
                                                    alt=""
                                                    className="size-11 shrink-0 rounded-lg bg-muted object-cover"
                                                />
                                            ) : (
                                                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                                    <ImageIcon className="size-4" />
                                                </span>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <Link href={`/admin/businesses/${b.id}`} className="block truncate font-semibold hover:underline">
                                                    {b.name}
                                                </Link>
                                                <p className="text-xs text-muted-foreground">{b.created_at && formatDate(b.created_at)}</p>
                                            </div>
                                            {b.is_vierify ? (
                                                <StatusPill tone="ok">{t('ap_verified')}</StatusPill>
                                            ) : (
                                                <StatusPill tone="warn">{t('ap_pending')}</StatusPill>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>

                        {/* ---------- Reviews ---------- */}
                        <Panel icon={MessageSquareText} title={t('ap_latest_reviews')}>
                            {reviews.length === 0 ? (
                                <Empty text={t('ap_no_reviews_written')} />
                            ) : (
                                <ul className="divide-y divide-border">
                                    {reviews.map((r) => (
                                        <li key={r.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                {r.shop_slug ? (
                                                    <a
                                                        href={`/tire-shops/${r.shop_slug}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="font-semibold hover:underline"
                                                    >
                                                        {r.shop}
                                                    </a>
                                                ) : (
                                                    <span className="font-semibold">{r.shop ?? '—'}</span>
                                                )}
                                                <RatingStars value={r.rate} />
                                            </div>
                                            <p className="text-sm text-muted-foreground">{r.comment || t('ap_no_comment')}</p>
                                            {r.created_at && <p className="text-xs text-muted-foreground">{formatDate(r.created_at)}</p>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                    </div>
                </div>
            </AdminPage>
        </AppLayout>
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

function Panel({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
    return (
        <section className="rounded-2xl border border-border bg-card">
            <header className="border-b border-border px-5 py-4">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
                    <Icon className="size-4 text-brand-strong dark:text-brand" />
                    {title}
                </h2>
            </header>
            <div className="p-5">{children}</div>
        </section>
    );
}

function Empty({ text }: { text: string }) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{text}</p>;
}
