import { AdminPage, StatusPill, TableEmpty, TablePanel } from '@/components/admin/admin-page';
import DataTableFilter from '@/components/DefaultDataTableFilter';
import PaginationWrapper from '@/components/PaginationWrapper';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { dateLocale } from '@/lib/format';
import { type BreadcrumbItem, type PaginatedData } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

interface LogRow {
    id: number;
    action: string;
    subject_type: string | null;
    subject_id: number | null;
    subject_label: string | null;
    properties: Record<string, string | number | boolean> | null;
    ip: string | null;
    user: { id: number; name: string } | null;
    created_at: string | null;
}

interface Props {
    logs: PaginatedData<LogRow>;
    filters: Record<string, string | number>;
    keepDays: number;
}

type Tone = 'ok' | 'warn' | 'muted' | 'danger';

const TONES: Record<string, Tone> = {
    'shop.verified': 'ok',
    'shop.restored': 'ok',
    'shop.created': 'ok',
    'user.created': 'ok',
    'shop.rejected': 'warn',
    'review.hidden': 'warn',
    'shop.deleted': 'danger',
    'shop.purged': 'danger',
    'user.deleted': 'danger',
    'review.deleted': 'danger',
};

/** Where the item can still be opened in the admin; null when it is gone. */
function itemHref(log: LogRow): string | null {
    if (!log.subject_id) return null;
    if (log.subject_type === 'Business') {
        if (log.action === 'shop.purged') return null;
        return log.action === 'shop.deleted' ? '/admin/trash' : `/admin/businesses/${log.subject_id}`;
    }
    if (log.subject_type === 'User' && log.action !== 'user.deleted') return `/admin/users/${log.subject_id}`;

    return null;
}

export default function ActivityIndex({ logs, filters, keepDays }: Props) {
    const { t, i18n } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [
        { title: t('dashboard'), href: '/admin/dashboard' },
        { title: t('ac_activity'), href: '/admin/activity' },
    ];

    const filterConfig = {
        search: { enabled: true, placeholder: t('ac_search'), debounce: 300 },
        perPage: { enabled: true, default: 20 },
        quickFilters: [
            {
                type: 'select',
                key: 'type',
                placeholder: t('ac_all'),
                options: [
                    { value: '', label: t('ac_all') },
                    { value: 'shop', label: t('ac_type_shop') },
                    { value: 'user', label: t('ac_type_user') },
                    { value: 'review', label: t('ac_type_review') },
                    { value: 'settings', label: t('ac_type_settings') },
                ],
            },
        ],
    };

    const when = (iso: string | null) =>
        iso
            ? new Date(iso).toLocaleString(dateLocale(i18n.language), {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
              })
            : '';

    const detail = (log: LogRow) => {
        const p = log.properties ?? {};
        const parts = [
            p.email,
            p.role,
            p.rating ? '★'.repeat(Number(p.rating)) : null,
            p.comment ? `“${p.comment}”` : null,
            p.auto ? t('ac_auto') : null,
        ];

        return parts.filter(Boolean).join(' · ');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('ac_activity')} />
            <AdminPage title={t('ac_activity')} description={t('ac_summary', { days: keepDays })}>
                <TablePanel toolbar={<DataTableFilter filters={filters} config={filterConfig} />} footer={<PaginationWrapper paginatedData={logs} />}>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('ac_what')}</TableHead>
                                <TableHead className="hidden md:table-cell">{t('ac_who')}</TableHead>
                                <TableHead className="hidden text-right sm:table-cell">{t('ac_when')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {logs.data.length === 0 ? (
                                <TableEmpty colSpan={3} title={t('ac_empty')} hint={t('ac_empty_hint')} />
                            ) : (
                                logs.data.map((log) => {
                                    const href = itemHref(log);
                                    const extra = detail(log);

                                    return (
                                        <TableRow key={log.id}>
                                            <TableCell className="min-w-56">
                                                <StatusPill tone={TONES[log.action] ?? 'muted'}>{t(`ac_${log.action.replace('.', '_')}`)}</StatusPill>
                                                {log.subject_label && (
                                                    <p className="mt-1 font-semibold">
                                                        {href ? (
                                                            <Link href={href} className="hover:underline">
                                                                {log.subject_label}
                                                            </Link>
                                                        ) : (
                                                            log.subject_label
                                                        )}
                                                    </p>
                                                )}
                                                {extra && <p className="mt-0.5 line-clamp-2 max-w-md text-xs text-muted-foreground">{extra}</p>}
                                                <p className="mt-1 text-xs text-muted-foreground sm:hidden">
                                                    {when(log.created_at)}
                                                    <span className="md:hidden"> · {log.user?.name ?? t('ac_system')}</span>
                                                </p>
                                                <p className="mt-1 hidden text-xs text-muted-foreground sm:block md:hidden">
                                                    {log.user?.name ?? t('ac_system')}
                                                </p>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">
                                                {log.user ? (
                                                    <Link href={`/admin/users/${log.user.id}`} className="hover:underline">
                                                        {log.user.name}
                                                    </Link>
                                                ) : (
                                                    <span className="text-muted-foreground">{t('ac_system')}</span>
                                                )}
                                                {log.ip && <span className="block text-xs text-muted-foreground tabular-nums">{log.ip}</span>}
                                            </TableCell>
                                            <TableCell className="hidden text-right text-sm whitespace-nowrap sm:table-cell">
                                                {when(log.created_at)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TablePanel>
            </AdminPage>
        </AppLayout>
    );
}
