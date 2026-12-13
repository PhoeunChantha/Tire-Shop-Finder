import { AdminPage, StatusPill, TableEmpty, TablePanel } from '@/components/admin/admin-page';
import DataTableFilter from '@/components/DefaultDataTableFilter';
import DeleteModal from '@/components/DeleteModal';
import PaginationWrapper from '@/components/PaginationWrapper';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { type BreadcrumbItem, type Business, type BusinessIndexProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Check, Eye, ImageIcon, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function BusinessIndex({ businesses, filters, provinces }: BusinessIndexProps) {
    const { t } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [
        { title: t('dashboard'), href: '/admin/dashboard' },
        { title: t('businesses'), href: '/admin/businesses' },
    ];
    const filterConfig = {
        search: { enabled: true, placeholder: t('as_search_shops'), debounce: 300 },
        perPage: { enabled: true, default: 10 },
        quickFilters: [
            {
                type: 'select',
                key: 'status',
                placeholder: t('as_filter_status'),
                options: [
                    { value: '', label: t('as_all_statuses') },
                    { value: 'verified', label: t('as_verified') },
                    { value: 'pending', label: t('as_pending_review') },
                ],
            },
            {
                type: 'select',
                key: 'province_id',
                placeholder: t('as_filter_province'),
                options: [{ value: '', label: t('as_all_provinces') }, ...provinces.map((p) => ({ value: p.id.toString(), label: p.name }))],
            },
        ],
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('businesses')} />
            <AdminPage
                title={t('businesses')}
                description={t('as_shops_desc', { count: businesses.total })}
                action={
                    <Button asChild>
                        <Link href={route('businesses.create')}>
                            <Plus className="size-4" />
                            {t('as_add_shop')}
                        </Link>
                    </Button>
                }
            >
                <TablePanel
                    toolbar={<DataTableFilter filters={filters} config={filterConfig} />}
                    footer={<PaginationWrapper paginatedData={businesses} />}
                >
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('as_shop')}</TableHead>
                                <TableHead className="hidden xl:table-cell">{t('location')}</TableHead>
                                <TableHead className="hidden xl:table-cell">{t('as_owner')}</TableHead>
                                <TableHead className="hidden sm:table-cell">{t('as_status')}</TableHead>
                                <TableHead className="hidden 2xl:table-cell">{t('as_created')}</TableHead>
                                <TableHead className="text-right">{t('as_actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {businesses.data.length === 0 ? (
                                <TableEmpty colSpan={6} title={t('as_no_shops_found')} hint={t('as_try_another_filter')} />
                            ) : (
                                businesses.data.map((business) => <BusinessRow key={business.id} business={business} />)
                            )}
                        </TableBody>
                    </Table>
                </TablePanel>
            </AdminPage>
        </AppLayout>
    );
}

function BusinessRow({ business }: { business: Business }) {
    const { t } = useTranslation();
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const location = [business.district?.name, business.province?.name].filter(Boolean).join(', ');

    return (
        <TableRow>
            <TableCell className="w-full max-w-0">
                <div className="flex items-center gap-3">
                    {business.image ? (
                        <img
                            src={getImageUrl(business.image, 'businesses')}
                            alt=""
                            loading="lazy"
                            className="size-11 shrink-0 rounded-lg bg-muted object-cover"
                        />
                    ) : (
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                            <ImageIcon className="size-4" />
                        </span>
                    )}
                    <div className="min-w-0">
                        <Link href={`/admin/businesses/${business.id}`} className="line-clamp-2 font-semibold whitespace-normal hover:underline">
                            {business.name}
                        </Link>
                        <p className="hidden truncate text-xs text-muted-foreground xl:block">{business.descriptions || t('as_no_description')}</p>
                        <p className="truncate text-xs text-muted-foreground xl:hidden">{location || '—'}</p>
                        <div className="mt-1 sm:hidden">
                            {business.is_vierify ? (
                                <StatusPill tone="ok">{t('as_verified')}</StatusPill>
                            ) : (
                                <StatusPill tone="warn">{t('as_pending')}</StatusPill>
                            )}
                        </div>
                    </div>
                </div>
            </TableCell>
            <TableCell className="hidden whitespace-nowrap text-muted-foreground xl:table-cell">{location || '—'}</TableCell>
            <TableCell className="hidden whitespace-nowrap xl:table-cell">{business.owner?.name ?? '—'}</TableCell>
            <TableCell className="hidden sm:table-cell">
                {business.is_vierify ? <StatusPill tone="ok">{t('as_verified')}</StatusPill> : <StatusPill tone="warn">{t('as_pending')}</StatusPill>}
            </TableCell>
            <TableCell className="hidden whitespace-nowrap text-muted-foreground 2xl:table-cell">{formatDate(business.created_at)}</TableCell>
            <TableCell>
                <div className="flex items-center justify-end gap-1">
                    <span className="hidden xl:inline-flex">
                        <IconLink href={`/admin/businesses/${business.id}`} label={t('view')}>
                            <Eye className="size-4" />
                        </IconLink>
                    </span>
                    <IconLink href={`/admin/businesses/${business.id}/edit`} label={t('edit')}>
                        <Pencil className="size-4" />
                    </IconLink>
                    <button
                        type="button"
                        title={t('delete')}
                        aria-label={t('delete')}
                        onClick={() => setConfirmDelete(true)}
                        className="hidden size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive sm:inline-flex"
                    >
                        <Trash2 className="size-4" />
                    </button>
                    <DeleteModal
                        open={confirmDelete}
                        setOpen={setConfirmDelete}
                        onConfirm={() => {
                            setDeleting(true);
                            router.delete(`/admin/businesses/${business.id}`, {
                                preserveScroll: true,
                                onFinish: () => {
                                    setDeleting(false);
                                    setConfirmDelete(false);
                                },
                            });
                        }}
                        title={t('as_delete_shop')}
                        description={t('as_delete_shop_full_desc')}
                        itemName={business.name}
                        confirmText={t('tr_move_to_trash')}
                        note={t('tr_note_restorable', { days: 30 })}
                        processing={deleting}
                    />
                    {business.is_vierify ? (
                        <Button
                            size="sm"
                            variant="outline"
                            aria-label={t('as_revoke')}
                            className="ml-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => router.patch(route('businesses.reject', business.id), {}, { preserveScroll: true })}
                        >
                            <X className="size-4" />
                            <span className="hidden sm:inline">{t('as_revoke')}</span>
                        </Button>
                    ) : (
                        <Button
                            size="sm"
                            aria-label={t('as_verify')}
                            className="ml-1 bg-brand text-ink hover:bg-brand-strong"
                            onClick={() => router.patch(route('businesses.verify', business.id), {}, { preserveScroll: true })}
                        >
                            <Check className="size-4" />
                            <span className="hidden sm:inline">{t('as_verify')}</span>
                        </Button>
                    )}
                </div>
            </TableCell>
        </TableRow>
    );
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            title={label}
            aria-label={label}
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
            {children}
        </Link>
    );
}
