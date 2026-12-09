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

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/admin/dashboard' },
    { title: 'Businesses', href: '/admin/businesses' },
];

export default function BusinessIndex({ businesses, filters, provinces }: BusinessIndexProps) {
    const filterConfig = {
        search: { enabled: true, placeholder: 'Search shops...', debounce: 300 },
        perPage: { enabled: true, default: 10 },
        quickFilters: [
            {
                type: 'select',
                key: 'status',
                placeholder: 'Filter by Status',
                options: [
                    { value: '', label: 'All statuses' },
                    { value: 'verified', label: 'Verified' },
                    { value: 'pending', label: 'Pending review' },
                ],
            },
            {
                type: 'select',
                key: 'province_id',
                placeholder: 'Filter by Province',
                options: [{ value: '', label: 'All provinces' }, ...provinces.map((p) => ({ value: p.id.toString(), label: p.name }))],
            },
        ],
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Businesses" />
            <AdminPage
                title="Businesses"
                description={`${businesses.total} tire shops · review, verify and edit listings`}
                action={
                    <Button asChild>
                        <Link href={route('businesses.create')}>
                            <Plus className="size-4" />
                            Add shop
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
                                <TableHead>Shop</TableHead>
                                <TableHead className="hidden lg:table-cell">Location</TableHead>
                                <TableHead className="hidden xl:table-cell">Owner</TableHead>
                                <TableHead className="hidden sm:table-cell">Status</TableHead>
                                <TableHead className="hidden 2xl:table-cell">Created</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {businesses.data.length === 0 ? (
                                <TableEmpty colSpan={6} title="No shops found" hint="Try another search or filter." />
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
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const location = [business.district?.name, business.province?.name].filter(Boolean).join(', ');

    return (
        <TableRow>
            <TableCell className="min-w-44">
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
                        <Link href={`/admin/businesses/${business.id}`} className="block truncate font-semibold hover:underline">
                            {business.name}
                        </Link>
                        <p className="hidden max-w-72 truncate text-xs text-muted-foreground lg:block">{business.descriptions || 'No description'}</p>
                        <p className="max-w-52 truncate text-xs text-muted-foreground lg:hidden">{location || '—'}</p>
                        <div className="mt-1 sm:hidden">
                            {business.is_vierify ? <StatusPill tone="ok">Verified</StatusPill> : <StatusPill tone="warn">Pending</StatusPill>}
                        </div>
                    </div>
                </div>
            </TableCell>
            <TableCell className="hidden whitespace-nowrap text-muted-foreground lg:table-cell">{location || '—'}</TableCell>
            <TableCell className="hidden whitespace-nowrap xl:table-cell">{business.owner?.name ?? '—'}</TableCell>
            <TableCell className="hidden sm:table-cell">
                {business.is_vierify ? <StatusPill tone="ok">Verified</StatusPill> : <StatusPill tone="warn">Pending</StatusPill>}
            </TableCell>
            <TableCell className="hidden whitespace-nowrap text-muted-foreground 2xl:table-cell">{formatDate(business.created_at)}</TableCell>
            <TableCell>
                <div className="flex items-center justify-end gap-1">
                    <IconLink href={`/admin/businesses/${business.id}`} label="View">
                        <Eye className="size-4" />
                    </IconLink>
                    <IconLink href={`/admin/businesses/${business.id}/edit`} label="Edit">
                        <Pencil className="size-4" />
                    </IconLink>
                    <button
                        type="button"
                        title="Delete"
                        aria-label="Delete"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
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
                        title="Delete shop"
                        description="This permanently removes the shop, its photos, services and reviews. This cannot be undone."
                        itemName={business.name}
                        confirmText="Delete shop"
                        processing={deleting}
                    />
                    {business.is_vierify ? (
                        <Button
                            size="sm"
                            variant="outline"
                            aria-label="Revoke"
                            className="ml-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => router.patch(route('businesses.reject', business.id), {}, { preserveScroll: true })}
                        >
                            <X className="size-4" />
                            <span className="hidden sm:inline">Revoke</span>
                        </Button>
                    ) : (
                        <Button
                            size="sm"
                            aria-label="Verify"
                            className="ml-1 bg-brand text-ink hover:bg-brand-strong"
                            onClick={() => router.patch(route('businesses.verify', business.id), {}, { preserveScroll: true })}
                        >
                            <Check className="size-4" />
                            <span className="hidden sm:inline">Verify</span>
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
