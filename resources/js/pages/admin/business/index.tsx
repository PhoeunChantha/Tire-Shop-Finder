import { AdminPage, StatusPill, TableEmpty, TablePanel } from '@/components/admin/admin-page';
import DataTableFilter from '@/components/DefaultDataTableFilter';
import DeleteModal from '@/components/DeleteModal';
import PaginationWrapper from '@/components/PaginationWrapper';
import { ShopImage } from '@/components/site/shop-image';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem, type Business, type BusinessIndexProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Check, Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function BusinessIndex({ businesses, filters, provinces }: BusinessIndexProps) {
    const { t } = useTranslation();
    const [ticked, setTicked] = useState<number[]>([]);
    // Only shops on screen count, so a filter or page change can never act on hidden rows.
    const selected = businesses.data.filter((b) => ticked.includes(b.id));
    const allSelected = selected.length > 0 && selected.length === businesses.data.length;
    const toggle = (id: number) => setTicked((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));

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
                                <TableHead className="w-px pr-0">
                                    <TickBox
                                        label={t('as_select_all')}
                                        checked={allSelected ? true : selected.length > 0 ? 'indeterminate' : false}
                                        disabled={businesses.data.length === 0}
                                        onChange={() => setTicked(allSelected ? [] : businesses.data.map((b) => b.id))}
                                    />
                                </TableHead>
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
                                <TableEmpty colSpan={7} title={t('as_no_shops_found')} hint={t('as_try_another_filter')} />
                            ) : (
                                businesses.data.map((business) => (
                                    <BusinessRow
                                        key={business.id}
                                        business={business}
                                        selected={ticked.includes(business.id)}
                                        onToggle={() => toggle(business.id)}
                                    />
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TablePanel>
                {selected.length > 0 && <BulkBar shops={selected} onClear={() => setTicked([])} />}
            </AdminPage>
        </AppLayout>
    );
}

/** Floating bar with the actions for every ticked shop. */
function BulkBar({ shops, onClear }: { shops: Business[]; onClear: () => void }) {
    const { t } = useTranslation();
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [busy, setBusy] = useState(false);
    const pending = shops.filter((s) => !s.is_vierify);
    const verified = shops.filter((s) => s.is_vierify);
    // Three buttons do not fit one phone row: count and close go on their own row there.
    const mixed = pending.length > 0 && verified.length > 0;
    const names = shops.slice(0, 3).map((s) => s.name);

    const run = (action: 'verify' | 'reject' | 'delete', targets: Business[]) =>
        router.post(
            route('businesses.bulk'),
            { action, ids: targets.map((s) => s.id) },
            {
                preserveScroll: true,
                onStart: () => setBusy(true),
                onSuccess: onClear,
                onFinish: () => {
                    setBusy(false);
                    setConfirmDelete(false);
                },
            },
        );

    return (
        <>
            {/* Keeps the pagination reachable above the floating bar */}
            <div aria-hidden className="h-16" />
            <div
                role="toolbar"
                aria-label={t('as_n_selected', { n: shops.length })}
                className={cn(
                    'fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit max-w-[calc(100vw-1.5rem)] flex-wrap items-center gap-2 rounded-2xl bg-ink p-2 text-white shadow-lift ring-1 ring-white/15',
                    mixed ? 'max-sm:px-3 sm:pl-4' : 'pl-4',
                )}
            >
                <span
                    aria-live="polite"
                    className={cn(
                        'mr-1 text-sm font-semibold whitespace-nowrap tabular-nums sm:mr-3',
                        mixed && 'max-sm:order-first max-sm:basis-[calc(100%-3rem)]',
                    )}
                >
                    {t('as_n_selected', { n: shops.length })}
                </span>
                {pending.length > 0 && (
                    <Button size="sm" disabled={busy} className="bg-brand text-ink hover:bg-brand-strong" onClick={() => run('verify', pending)}>
                        <Check className="hidden size-4 sm:block" />
                        {t('as_verify_n', { n: pending.length })}
                    </Button>
                )}
                {verified.length > 0 && (
                    <Button size="sm" disabled={busy} className="bg-white text-ink hover:bg-white/85" onClick={() => run('reject', verified)}>
                        <EyeOff className="hidden size-4 sm:block" />
                        {t('as_unverify_n', { n: verified.length })}
                    </Button>
                )}
                <Button size="sm" variant="destructive" disabled={busy} onClick={() => setConfirmDelete(true)}>
                    <Trash2 className="hidden size-4 sm:block" />
                    {t('as_delete_n', { n: shops.length })}
                </Button>
                <button
                    type="button"
                    title={t('as_clear_selection')}
                    aria-label={t('as_clear_selection')}
                    onClick={onClear}
                    className={cn(
                        'inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white',
                        mixed && 'max-sm:order-first',
                    )}
                >
                    <X className="size-4" />
                </button>
            </div>
            <DeleteModal
                open={confirmDelete}
                setOpen={setConfirmDelete}
                onConfirm={() => run('delete', shops)}
                title={t('as_delete_selected')}
                description={t('as_delete_selected_desc')}
                itemName={`${t('as_n_shops', { n: shops.length })} (${names.join(', ')}${shops.length > names.length ? ', …' : ''})`}
                confirmText={t('tr_move_to_trash')}
                note={t('tr_note_restorable', { days: 30 })}
                processing={busy}
            />
        </>
    );
}

/** Checkbox with a finger-sized hit area. */
function TickBox({
    label,
    checked,
    disabled,
    onChange,
}: {
    label: string;
    checked: boolean | 'indeterminate';
    disabled?: boolean;
    onChange: () => void;
}) {
    return (
        <label className="-m-2 inline-flex cursor-pointer p-2 align-middle">
            <Checkbox
                aria-label={label}
                checked={checked}
                disabled={disabled}
                onCheckedChange={onChange}
                className="size-5 data-[state=indeterminate]:opacity-60"
            />
        </label>
    );
}

function BusinessRow({ business, selected, onToggle }: { business: Business; selected: boolean; onToggle: () => void }) {
    const { t } = useTranslation();
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const location = [business.district?.name, business.province?.name].filter(Boolean).join(', ');

    return (
        <TableRow data-state={selected ? 'selected' : undefined}>
            <TableCell className="w-px pr-0">
                <TickBox label={t('as_select_shop', { name: business.name })} checked={selected} onChange={onToggle} />
            </TableCell>
            <TableCell className="w-full max-w-0">
                <div className="flex items-center gap-3">
                    <ShopImage src={business.image ?? null} alt="" name={business.name} className="size-11 shrink-0 rounded-lg" />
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
