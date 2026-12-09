import { Head } from '@inertiajs/react';
import { FormEvent, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AdminPage } from '@/components/admin/admin-page';
import BusinessSettingForm from '@/components/business-setting/BusinessSettingForm';
import useBusinessSettingForm from '@/hooks/business-setting/use-businessSettingForm';
import AppLayout from '@/layouts/app-layout';
import { getImageUrl } from '@/lib/imageHelper';

import type { BusinessSettingFormData, BusinessSettingIndexProps } from '@/types/business-setting';

// Constants for image setting types
const IMAGE_SETTING_TYPES = ['login_bg_image', 'system_logo', 'system_fav_icon', 'about_banner_image', 'contact_banner_image'] as const;

/**
 * Business Settings Index Page
 * Handles both creation and editing of business settings in a unified form
 */
export default function Index({ businessSettingsData }: BusinessSettingIndexProps) {
    const { t } = useTranslation();
    const isEdit = businessSettingsData.length > 0;

    /**
     * Transform business settings array into form data structure
     * Memoized to prevent unnecessary recalculations
     */
    const initialFormData = useMemo((): Partial<BusinessSettingFormData> => {
        const typeData: Record<string, unknown> = {};
        const imageData: Record<string, string | null> = {};

        businessSettingsData.forEach((setting) => {
            if ((IMAGE_SETTING_TYPES as readonly string[]).includes(setting.type)) {
                typeData[setting.type] = null;
                const imageUrl = setting.value ? getImageUrl(setting.value, 'business-settings') : null;
                imageData[`current_${setting.type}`] = imageUrl;
            } else {
                // Handle translation data
                if (setting.type.endsWith('_translations')) {
                    try {
                        typeData[setting.type] = JSON.parse(setting.value ?? '');
                    } catch {
                        // If JSON parsing fails, treat as empty translations
                        typeData[setting.type] = { en: '', km: '' };
                    }
                } else {
                    typeData[setting.type] = setting.value;
                }
            }
        });

        const result = {
            type: typeData,
            ...imageData,
        };
        return result;
    }, [businessSettingsData]);

    const { data, setData, submit, processing, errors } = useBusinessSettingForm({
        initialData: initialFormData,
        isEdit,
    });

    /**
     * Handle form submission
     * Memoized to prevent unnecessary re-renders
     */
    const handleSubmit = useCallback(
        (e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            submit();
        },
        [submit],
    );

    const submitText = t('st_save_settings');

    return (
        <AppLayout breadcrumbs={[{ title: t('st_settings'), href: '/admin/business-settings' }]}>
            <Head title={t('st_business_settings_head')} />
            <AdminPage eyebrow={t('st_settings')} title={t('st_business_settings')} description={t('st_business_settings_desc')}>
                <BusinessSettingForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={handleSubmit}
                    submitText={submitText}
                    isEdit={isEdit}
                />
            </AdminPage>
        </AppLayout>
    );
}
