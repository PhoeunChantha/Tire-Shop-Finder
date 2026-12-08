import { AdminPage, StatusPill } from '@/components/admin/admin-page';
import { BusinessForm, type BusinessFormValues } from '@/components/business/business-form';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

interface Props {
    business: BusinessFormValues & { id: number; name: string };
    provinces: { id: number; name: string }[];
    users: { id: number; name: string; email: string }[];
}

export default function AdminBusinessEdit({ business, provinces, users }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Businesses', href: '/admin/businesses' },
                { title: business.name, href: `/admin/businesses/${business.id}/edit` },
            ]}
        >
            <Head title={`Edit ${business.name}`} />
            <AdminPage
                eyebrow="Edit shop"
                title={business.name}
                action={business.is_vierify ? <StatusPill tone="ok">Verified</StatusPill> : <StatusPill tone="warn">Pending review</StatusPill>}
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
