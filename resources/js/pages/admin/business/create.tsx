import { AdminPage } from '@/components/admin/admin-page';
import { BusinessForm } from '@/components/business/business-form';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

interface Props {
    provinces: { id: number; name: string }[];
    users: { id: number; name: string; email: string }[];
}

export default function AdminBusinessCreate({ provinces, users }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Businesses', href: '/admin/businesses' },
                { title: 'Add shop', href: '/admin/businesses/create' },
            ]}
        >
            <Head title="Add shop" />
            <AdminPage eyebrow="Businesses" title="Add shop" description="Create a listing for a tire shop. You can add services next.">
                <BusinessForm provinces={provinces} users={users} submitUrl="/admin/businesses" method="post" cancelHref="/admin/businesses" />
            </AdminPage>
        </AppLayout>
    );
}
