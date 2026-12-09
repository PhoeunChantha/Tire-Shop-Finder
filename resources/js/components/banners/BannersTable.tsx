import ActionButtons from '@/components/action-button';
import { AdminPage, StatusPill, TableEmpty, TablePanel } from '@/components/admin/admin-page';
import DataTableFilter from '@/components/DefaultDataTableFilter';
import DeleteModal from '@/components/DeleteModal';
import PaginationWrapper from '@/components/PaginationWrapper';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { type PaginatedData } from '@/types';
import { Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ImageIcon, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Banner {
    id: number;
    title: string;
    descriptions: string;
    image: string | null;
    is_active: boolean;
    sort_order: number;
    creator: {
        name: string;
        email: string;
    };
    created_at: string;
}

interface BannersTableProps {
    banners: {
        data: Banner[];
        total: number;
        current_page: number;
        last_page: number;
        per_page: number;
        from: number;
        to: number;
    };
    filters: {
        search: string;
        status: string;
        per_page: number;
        page: number;
    };
}

export default function BannersTable({ banners, filters }: BannersTableProps) {
    const { t } = useTranslation();
    const [deleteModal, setDeleteModal] = useState({
        open: false,
        banner: null as Banner | null,
        processing: false,
    });

    const handleDeleteClick = (banner: Banner) => {
        setDeleteModal({
            open: true,
            banner,
            processing: false,
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteModal.banner) return;

        setDeleteModal((prev) => ({ ...prev, processing: true }));

        router.delete(route('banners.destroy', deleteModal.banner.id), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                setDeleteModal({ open: false, banner: null, processing: false });
            },
            onError: () => {
                setDeleteModal((prev) => ({ ...prev, processing: false }));
            },
        });
    };

    const getBannerActions = (banner: Banner) => [
        {
            key: 'view',
            label: t('ap_view'),
            href: route('banners.show', banner.id),
        },
        {
            key: 'edit',
            label: t('ap_edit'),
            href: route('banners.edit', banner.id),
        },
        {
            key: banner.is_active ? 'deactivate' : 'activate',
            label: banner.is_active ? t('ap_deactivate') : t('ap_activate'),
            onClick: () => toggleStatus(banner.id, banner.is_active),
            className: banner.is_active ? 'text-orange-600' : 'text-green-600',
        },
        {
            key: 'delete',
            label: t('ap_delete'),
            onClick: () => handleDeleteClick(banner),
            className: 'text-red-600',
        },
    ];

    const filterConfig = {
        search: {
            enabled: true,
            placeholder: t('ap_search_banners'),
            debounce: 300,
        },
        perPage: {
            enabled: true,
            default: 10,
        },
        quickFilters: [
            {
                type: 'select',
                key: 'status',
                placeholder: t('ap_filter_by_status'),
                options: [
                    { value: '', label: t('ap_all_banners') },
                    { value: 'active', label: t('ap_active') },
                    { value: 'inactive', label: t('ap_inactive') },
                ],
            },
        ],
    };

    const handleSortOrderChange = (bannerId: number, direction: 'up' | 'down') => {
        router.post(
            route('banners.sort'),
            {
                banner_id: bannerId,
                direction: direction,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const toggleStatus = (bannerId: number, currentStatus: boolean) => {
        router.patch(
            route('banners.toggle-status', bannerId),
            {
                is_active: !currentStatus,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    return (
        <>
            <AdminPage
                title={t('ap_banners')}
                description={t('ap_banners_description')}
                action={
                    <Button asChild>
                        <Link href={route('banners.create')}>
                            <Plus className="size-4" />
                            {t('ap_add_banner')}
                        </Link>
                    </Button>
                }
            >
                <TablePanel
                    toolbar={<DataTableFilter filters={filters} config={filterConfig} />}
                    footer={<PaginationWrapper paginatedData={banners as unknown as PaginatedData<unknown>} />}
                >
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('ap_banner')}</TableHead>
                                <TableHead className="hidden lg:table-cell">{t('ap_status')}</TableHead>
                                <TableHead className="hidden sm:table-cell">{t('ap_order')}</TableHead>
                                <TableHead className="hidden xl:table-cell">{t('ap_created')}</TableHead>
                                <TableHead className="text-right">{t('ap_actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {banners.data.length === 0 ? (
                                <TableEmpty colSpan={5} title={t('ap_no_banners')} hint={t('ap_no_banners_hint')} />
                            ) : (
                                banners.data.map((banner) => (
                                    <TableRow key={banner.id}>
                                        <TableCell className="min-w-56">
                                            <div className="flex items-center gap-3">
                                                {banner.image ? (
                                                    <img
                                                        src={getImageUrl(banner.image, 'banners')}
                                                        alt=""
                                                        loading="lazy"
                                                        className="h-11 w-20 shrink-0 rounded-lg bg-muted object-cover"
                                                    />
                                                ) : (
                                                    <span className="flex h-11 w-20 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                                        <ImageIcon className="size-4" />
                                                    </span>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold">{banner.title}</p>
                                                    <p className="max-w-80 truncate text-xs text-muted-foreground">{banner.descriptions}</p>
                                                    <div className="mt-1 lg:hidden">
                                                        {banner.is_active ? (
                                                            <StatusPill tone="ok">{t('ap_active')}</StatusPill>
                                                        ) : (
                                                            <StatusPill tone="muted">{t('ap_inactive')}</StatusPill>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                            <button
                                                type="button"
                                                onClick={() => toggleStatus(banner.id, banner.is_active)}
                                                title={t('ap_toggle_status')}
                                            >
                                                {banner.is_active ? (
                                                    <StatusPill tone="ok">{t('ap_active')}</StatusPill>
                                                ) : (
                                                    <StatusPill tone="muted">{t('ap_inactive')}</StatusPill>
                                                )}
                                            </button>
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <div className="flex items-center gap-1">
                                                <span className="w-6 font-display text-base font-bold tabular-nums">{banner.sort_order}</span>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-7"
                                                    onClick={() => handleSortOrderChange(banner.id, 'up')}
                                                    aria-label={t('ap_move_up')}
                                                >
                                                    <ArrowUp className="size-3.5" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-7"
                                                    onClick={() => handleSortOrderChange(banner.id, 'down')}
                                                    aria-label={t('ap_move_down')}
                                                >
                                                    <ArrowDown className="size-3.5" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden whitespace-nowrap text-muted-foreground xl:table-cell">
                                            <p className="text-foreground">{banner.creator?.name ?? '—'}</p>
                                            <p className="text-xs">{formatDate(banner.created_at)}</p>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end">
                                                <ActionButtons actions={getBannerActions(banner)} item={banner} layout="dropdown" />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TablePanel>
            </AdminPage>

            <DeleteModal
                open={deleteModal.open}
                setOpen={(open) => setDeleteModal((prev) => ({ ...prev, open }))}
                onConfirm={handleDeleteConfirm}
                title={t('ap_delete_banner')}
                description={t('ap_delete_banner_confirm')}
                itemName={deleteModal.banner?.title || ''}
                confirmText={t('ap_delete_banner')}
                processing={deleteModal.processing}
            />
        </>
    );
}
