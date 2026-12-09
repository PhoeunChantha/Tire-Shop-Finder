import BannerForm from '@/components/banners/BannerForm';
import useBannerForm from '@/hooks/banners/use-bannerForm';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function BannerCreate({ auth }: { auth: any }) {
    const { t } = useTranslation();
    const [activeLanguage, setActiveLanguage] = useState<'en' | 'km'>('en');
    const { data, setData, processing, errors, createBanner } = useBannerForm();

    return (
        <AppLayout>
            <Head title={t('ap_create_banner')} />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{t('ap_create_banner')}</h1>
                        <p className="text-gray-600">{t('ap_create_banner_desc')}</p>
                    </div>
                </div>

                <BannerForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={createBanner}
                    submitText={t('ap_create_banner')}
                    activeLanguage={activeLanguage}
                    setActiveLanguage={setActiveLanguage}
                />
            </div>
        </AppLayout>
    );
}
