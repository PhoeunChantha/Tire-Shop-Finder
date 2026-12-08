import { BusinessForm } from '@/components/business/business-form';
import WebsiteLayout from '@/layouts/website-layout';
import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

interface Props {
    provinces: { id: number; name: string }[];
}

export default function CreateBusiness({ provinces }: Props) {
    const { t } = useTranslation();

    return (
        <WebsiteLayout>
            <Head title={t('bf_register_title')} />
            <div className="site-container py-8 md:py-12">
                <header className="mb-8">
                    <p className="text-xs font-semibold tracking-[0.2em] text-brand-strong uppercase">{t('bf_owner_eyebrow')}</p>
                    <h1 className="text-4xl font-bold text-ink uppercase md:text-5xl">{t('bf_register_title')}</h1>
                    <p className="mt-2 max-w-2xl text-ink-muted">{t('bf_register_sub')}</p>
                </header>
                <BusinessForm provinces={provinces} submitUrl="/create-business" method="post" cancelHref="/user-dashboard" />
            </div>
        </WebsiteLayout>
    );
}
