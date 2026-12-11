import { AdminPage, StatusPill, TableEmpty, TablePanel } from '@/components/admin/admin-page';
import DataTableFilter from '@/components/DefaultDataTableFilter';
import PaginationWrapper from '@/components/PaginationWrapper';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { type BreadcrumbItem, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ImageIcon, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface TrashedShop {
    id: number;
    name: string;
    slug: string;
    image: string | null;
    is_vierify: boolean;
    province: string | null;
    owner: { id: number; name: string; email: string } | null;
    deleted_at: string | null;
    deleted_by: string | null;
    purge_at: string | null;
}

interface Props {
    shops: PaginatedData<TrashedShop>;
    filters: Record<string, string | number>;
    trashDays: number;
}

const DAY = 86_400_000;

export default function TrashIndex({ shops, filters, trashDays }: Props) {
    const { t } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [
        { title: t('dashboard'), href: '/admin/dashboard' },
        { title: t('tr_trash'), href: '/admin/trash' },
    ];
    const [toPurge, setToPurge] = useState<TrashedShop | null>(null);
    const [busy, setBusy] = useState<number | null>(null);

    const filterConfig = {
        search: { enabled: true, placeholder: t('tr_search'), debounce: 300 },
        perPage: { enabled: true, default: 10 },
    };

    const restore = (shop: TrashedShop) => {
        setBusy(shop.id);
        router.patch(route('admin.trash.restore', shop.id), {}, { preserveScroll: true, onFinish: () => setBusy(null) });
    };

    const daysLeft = (iso: string | null) => (iso ? Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / DAY)) : null);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('tr_trash')} />
            <AdminPage title={t('tr_trash')} description={t('tr_summary', { count: shops.total, days: trashDays })}>
                <TablePanel
                    toolbar={<DataTableFilter filters={filters} config={filterConfig} />}
                    footer={<PaginationWrapper paginatedData={shops} />}
                >
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('tr_shop')}</TableHead>
                                <TableHead className="hidden md:table-cell">{t('tr_deleted')}</TableHead>
                                <TableHead className="hidden lg:table-cell">{t('tr_removed_in')}</TableHead>
                                <TableHead className="text-right">{t('as_actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {shops.data.length === 0 ? (
                                <TableEmpty colSpan={4} title={t('tr_empty')} hint={t('tr_empty_hint')} />
                            ) : (
                                shops.data.map((s) => {
                                    const left = daysLeft(s.purge_at);
                                    const leftText = left === 0 ? t('tr_today') : t('tr_days_left', { count: left ?? 0 });

                                    return (
                                        <TableRow key={s.id}>
                                            <TableCell className="min-w-56">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                                                        {s.image ? (
                                                            <img
                                                                src={getImageUrl(s.image, 'businesses')}
                                                                alt=""
                                                                className="size-full object-cover grayscale"
                                                            />
                                                        ) : (
                                                            <ImageIcon className="size-4 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-semibold">{s.name}</p>
                                                        <p className="truncate text-xs text-muted-foreground">
                                                            {s.owner ? (
                                                                <Link href={`/admin/users/${s.owner.id}`} className="hover:underline">
                                                                    {s.owner.name}
                                                                </Link>
                                                            ) : (
                                                                '—'
                                                            )}
                                                            {s.province && ` · ${s.province}`}
                                                        </p>
                                                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                            <StatusPill tone={s.is_vierify ? 'ok' : 'warn'}>
                                                                {s.is_vierify ? t('tr_was_live') : t('tr_was_pending')}
                                                            </StatusPill>
                                                            <span className="text-xs text-muted-foreground md:hidden">
                                                                {formatDate(s.deleted_at ?? '')}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">
                                                {formatDate(s.deleted_at ?? '')}
                                                {s.deleted_by && (
                                                    <span className="block text-xs text-muted-foreground">
                                                        {t('tr_deleted_by', { name: s.deleted_by })}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="hidden lg:table-cell">
                                                <StatusPill tone={left !== null && left <= 3 ? 'danger' : 'muted'}>{leftText}</StatusPill>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button size="sm" variant="outline" disabled={busy === s.id} onClick={() => restore(s)}>
                                                        <RotateCcw className="size-4" />
                                                        {t('tr_restore')}
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        aria-label={t('tr_delete_forever')}
                                                        title={t('tr_delete_forever')}
                                                        className="size-8 text-muted-foreground hover:text-destructive"
                                                        onClick={() => setToPurge(s)}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TablePanel>
            </AdminPage>

            <Dialog open={toPurge !== null} onOpenChange={(open) => !open && setToPurge(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('tr_delete_forever_q')}</DialogTitle>
                        <DialogDescription>{t('tr_delete_forever_desc', { name: toPurge?.name ?? '' })}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setToPurge(null)}>
                            {t('cancel')}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() =>
                                toPurge &&
                                router.delete(route('admin.trash.destroy', toPurge.id), {
                                    preserveScroll: true,
                                    onFinish: () => setToPurge(null),
                                })
                            }
                        >
                            {t('tr_delete_forever')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
