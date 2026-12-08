import BannersTable from '@/components/banners/BannersTable';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

interface Banner {
    id: number;
    title: string;
    descriptions: string;
    image: string | null;
    url: string | null;
    is_active: boolean;
    sort_order: number;
    creator: {
        name: string;
        email: string;
    };
    created_at: string;
}

interface BannerIndexProps {
    auth: any;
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

export default function BannerIndex({ banners, filters }: BannerIndexProps) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/admin/dashboard' },
                { title: 'Banners', href: '/admin/banners' },
            ]}
        >
            <Head title="Banner Management" />
            <BannersTable banners={banners} filters={filters} />
        </AppLayout>
    );
}
