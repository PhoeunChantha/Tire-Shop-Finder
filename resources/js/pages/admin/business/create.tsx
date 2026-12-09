import { AdminPage } from '@/components/admin/admin-page';
import { BusinessForm } from '@/components/business/business-form';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

interface Props {
    provinces: { id: number; name: string }[];
    users: { id: number; name: string; email: string }[];
}

export default function AdminBusinessCreate({ provinces, users }: Props) {
    const { t } = useTranslation();

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('businesses'), href: '/admin/businesses' },
                { title: t('as_add_shop'), href: '/admin/businesses/create' },
            ]}
        >
            <Head title={t('as_add_shop')} />
            <AdminPage eyebrow={t('businesses')} title={t('as_add_shop')} description={t('as_create_shop_desc')}>
                <BusinessForm provinces={provinces} users={users} submitUrl="/admin/businesses" method="post" cancelHref="/admin/businesses" />
            </AdminPage>
        </AppLayout>
    );
}
