import { AdminPage, StatusPill, TableEmpty, TablePanel } from '@/components/admin/admin-page';
import DataTableFilter from '@/components/DefaultDataTableFilter';
import PaginationWrapper from '@/components/PaginationWrapper';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, EyeOff, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ReviewRow {
    id: number;
    rate: number;
    comment: string | null;
    is_hidden: boolean;
    created_at: string | null;
    user: { id: number; name: string; email: string } | null;
    business: { id: number; name: string; slug: string } | null;
}

interface Props {
    reviews: PaginatedData<ReviewRow>;
    filters: Record<string, string | number>;
    counts: { all: number; hidden: number; low: number };
}

export default function ReviewIndex({ reviews, filters, counts }: Props) {
    const { t } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [
        { title: t('dashboard'), href: '/admin/dashboard' },
        { title: t('reviews'), href: '/admin/reviews' },
    ];
    const [toDelete, setToDelete] = useState<ReviewRow | null>(null);

    const filterConfig = {
        search: { enabled: true, placeholder: t('as_search_reviews'), debounce: 300 },
        perPage: { enabled: true, default: 10 },
        quickFilters: [
            {
                type: 'select',
                key: 'status',
                placeholder: t('as_visibility'),
                options: [
                    { value: '', label: t('as_all_reviews') },
                    { value: 'visible', label: t('as_visible') },
                    { value: 'hidden', label: t('as_hidden') },
                ],
            },
            {
                type: 'select',
                key: 'rate',
                placeholder: t('rating'),
                options: [
                    { value: '', label: t('as_all_ratings') },
                    ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: t('as_n_stars', { count: n }) })),
                ],
            },
        ],
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('reviews')} />
            <AdminPage title={t('reviews')} description={t('as_reviews_summary', { all: counts.all, hidden: counts.hidden, low: counts.low })}>
                <TablePanel
                    toolbar={<DataTableFilter filters={filters} config={filterConfig} />}
                    footer={<PaginationWrapper paginatedData={reviews} />}
                >
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('as_review')}</TableHead>
                                <TableHead className="hidden md:table-cell">{t('as_shop')}</TableHead>
                                <TableHead className="hidden lg:table-cell">{t('as_by')}</TableHead>
                                <TableHead className="hidden sm:table-cell">{t('as_status')}</TableHead>
                                <TableHead className="text-right">{t('as_actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {reviews.data.length === 0 ? (
                                <TableEmpty colSpan={5} title={t('as_no_reviews_found')} hint={t('as_try_another_filter')} />
                            ) : (
                                reviews.data.map((r) => (
                                    <TableRow key={r.id} className={cn(r.is_hidden && 'bg-muted/40')}>
                                        <TableCell className="min-w-56">
                                            <Stars value={r.rate} />
                                            <p
                                                className={cn(
                                                    'mt-1 line-clamp-2 max-w-md text-sm',
                                                    r.is_hidden && 'text-muted-foreground line-through',
                                                )}
                                            >
                                                {r.comment || <span className="text-muted-foreground italic">{t('as_no_comment')}</span>}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {formatDate(r.created_at ?? '')}
                                                <span className="md:hidden"> · {r.business?.name ?? '—'}</span>
                                                <span className="lg:hidden"> · {r.user?.name ?? t('as_guest')}</span>
                                            </p>
                                            <div className="mt-1 sm:hidden">
                                                {r.is_hidden ? (
                                                    <StatusPill tone="muted">{t('as_hidden')}</StatusPill>
                                                ) : (
                                                    <StatusPill tone="ok">{t('as_visible')}</StatusPill>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            {r.business ? (
                                                <Link href={`/admin/businesses/${r.business.id}`} className="font-semibold hover:underline">
                                                    {r.business.name}
                                                </Link>
                                            ) : (
                                                '—'
                                            )}
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                            {r.user ? (
                                                <Link href={`/admin/users/${r.user.id}`} className="hover:underline">
                                                    {r.user.name}
                                                    <span className="block text-xs text-muted-foreground">{r.user.email}</span>
                                                </Link>
                                            ) : (
                                                <span className="text-muted-foreground">{t('as_guest')}</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            {r.is_hidden ? (
                                                <StatusPill tone="muted">{t('as_hidden')}</StatusPill>
                                            ) : (
                                                <StatusPill tone="ok">{t('as_visible')}</StatusPill>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => router.patch(route('admin.reviews.toggle', r.id), {}, { preserveScroll: true })}
                                                >
                                                    {r.is_hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                                                    <span className="hidden sm:inline">{r.is_hidden ? t('as_show') : t('as_hide')}</span>
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={t('as_delete_review')}
                                                    className="size-8 text-muted-foreground hover:text-destructive"
                                                    onClick={() => setToDelete(r)}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TablePanel>
            </AdminPage>

            <Dialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('as_delete_review_q')}</DialogTitle>
                        <DialogDescription>{t('as_delete_review_desc')}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setToDelete(null)}>
                            {t('cancel')}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() =>
                                toDelete &&
                                router.delete(route('admin.reviews.destroy', toDelete.id), {
                                    preserveScroll: true,
                                    onFinish: () => setToDelete(null),
                                })
                            }
                        >
                            {t('delete')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function Stars({ value }: { value: number }) {
    const { t } = useTranslation();

    return (
        <span className="inline-flex gap-0.5" aria-label={t('as_stars_of_5', { value })}>
            {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={cn('size-3.5', n <= value ? 'fill-brand text-brand' : 'text-muted-foreground/40')} />
            ))}
        </span>
    );
}
