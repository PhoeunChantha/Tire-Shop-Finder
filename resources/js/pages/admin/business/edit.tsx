import { AdminPage, StatusPill } from '@/components/admin/admin-page';
import { BusinessForm, type BusinessFormValues } from '@/components/business/business-form';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

interface Props {
    business: BusinessFormValues & { id: number; name: string };
    provinces: { id: number; name: string }[];
    users: { id: number; name: string; email: string }[];
}

export default function AdminBusinessEdit({ business, provinces, users }: Props) {
    const { t } = useTranslation();

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('businesses'), href: '/admin/businesses' },
                { title: business.name, href: `/admin/businesses/${business.id}/edit` },
            ]}
        >
            <Head title={t('as_edit_name', { name: business.name })} />
            <AdminPage
                eyebrow={t('as_edit_shop')}
                title={business.name}
                action={
                    business.is_vierify ? (
                        <StatusPill tone="ok">{t('as_verified')}</StatusPill>
                    ) : (
                        <StatusPill tone="warn">{t('as_pending_review')}</StatusPill>
                    )
                }
            >
                <BusinessForm
                    business={business}
                    provinces={provinces}
                    users={users}
                    submitUrl={`/admin/businesses/${business.id}`}
                    method="put"
                    cancelHref="/admin/businesses"
                />
            </AdminPage>
        </AppLayout>
    );
}
