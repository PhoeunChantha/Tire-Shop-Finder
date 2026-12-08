import { BusinessForm, type BusinessFormValues } from '@/components/business/business-form';
import WebsiteLayout from '@/layouts/website-layout';
import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

interface Props {
    business: BusinessFormValues & { slug: string; name: string };
    provinces: { id: number; name: string }[];
}

export default function EditBusiness({ business, provinces }: Props) {
    const { t } = useTranslation();

    return (
        <WebsiteLayout>
            <Head title={`${t('bf_edit_title')} · ${business.name}`} />
            <div className="site-container py-8 md:py-12">
                <header className="mb-8">
                    <p className="text-xs font-semibold tracking-[0.2em] text-brand-strong uppercase">{t('bf_edit_title')}</p>
                    <h1 className="text-4xl font-bold text-ink uppercase md:text-5xl">{business.name}</h1>
                </header>
                <BusinessForm
                    business={business}
                    provinces={provinces}
                    submitUrl={`/businesses/${business.slug}`}
                    method="put"
                    cancelHref="/user-dashboard"
                />
            </div>
        </WebsiteLayout>
    );
}
