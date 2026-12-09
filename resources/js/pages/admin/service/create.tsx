import { PriceInput, type Currency } from '@/components/business/price-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IconInput } from '@/components/ui/icon-input';
import { ImageUpload } from '@/components/ui/image-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Business } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Building, Globe, Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface AdminServiceCreateProps {
    business: Business;
}

interface ServiceFormData {
    name: string;
    price: string;
    currency: Currency;
    descriptions: string;
    name_translations: {
        en: string;
        km: string;
    };
    descriptions_translations: {
        en: string;
        km: string;
    };
    status: boolean;
    image: File | string | null;
    icon: string | null;
}

export default function AdminServiceCreate({ business }: AdminServiceCreateProps) {
    const { t } = useTranslation();
    const [activeLanguage, setActiveLanguage] = useState<'en' | 'km'>('en');
    const [services, setServices] = useState<ServiceFormData[]>([
        {
            name: '',
            price: '',
            currency: 'USD' as Currency,
            descriptions: '',
            name_translations: { en: '', km: '' },
            descriptions_translations: { en: '', km: '' },
            status: true,
            image: null,
            icon: null,
        },
    ]);

    const { setData, post, processing, errors } = useForm({
        services: [
            {
                name: '',
                price: '',
                currency: 'USD' as Currency,
                descriptions: '',
                name_translations: { en: '', km: '' },
                descriptions_translations: { en: '', km: '' },
                status: true,
                image: null,
                icon: null,
            },
        ],
    });

    // Sync services state with form data on initial load
    useEffect(() => {
        setData('services', services);
    }, [services, setData]);

    const handleServiceChange = (index: number, field: keyof ServiceFormData, value: string | boolean) => {
        const newServices = [...services];
        newServices[index] = { ...newServices[index], [field]: value };
        setServices(newServices);

        // Update the Inertia form data
        setData('services', newServices);
    };

    const addService = () => {
        const newServices = [
            ...services,
            {
                name: '',
                price: '',
                currency: 'USD' as Currency,
                descriptions: '',
                name_translations: { en: '', km: '' },
                descriptions_translations: { en: '', km: '' },
                status: true,
                image: null,
                icon: null,
            },
        ];
        setServices(newServices);
        setData('services', newServices);
    };

    const removeService = (index: number) => {
        if (services.length > 1) {
            const newServices = services.filter((_, i) => i !== index);
            setServices(newServices);
            setData('services', newServices);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Filter out empty services
        const validServices = services.filter((service) => service.name.trim() !== '' && service.price.trim() !== '');

        if (validServices.length === 0) {
            return;
        }

        // Submit with filtered services
        post(route('admin.services.store', business.id), {
            data: { services: validServices },
        });
    };

    return (
        <AppLayout>
            <Head title={t('as_add_services_title', { business: business.name })} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Building className="h-5 w-5" />
                            {t('as_business_label', { name: business.name })}
                        </CardTitle>
                        <div className="text-sm text-muted-foreground">{t('as_add_services_desc')}</div>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Services Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b pb-2">
                                    <Globe className="h-5 w-5" />
                                    <h3 className="text-lg font-medium">{t('as_services_pricing')}</h3>
                                </div>

                                {/* Language Tabs */}
                                <Tabs value={activeLanguage} onValueChange={(value) => setActiveLanguage(value as 'en' | 'km')}>
                                    <TabsList className="mb-6 grid w-full max-w-md grid-cols-2">
                                        <TabsTrigger value="en" className="flex items-center gap-2">
                                            <span>🇺🇸</span>
                                            <span>English</span>
                                        </TabsTrigger>
                                        <TabsTrigger value="km" className="flex items-center gap-2">
                                            <span>🇰🇭</span>
                                            <span>ខ្មែរ</span>
                                        </TabsTrigger>
                                    </TabsList>

                                    {/* English Tab */}
                                    <TabsContent value="en" className="space-y-6">
                                        {services.map((service, index) => (
                                            <div key={index} className="space-y-4 rounded-lg border bg-gray-50 p-6">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-lg font-medium text-gray-900">{t('as_service_n_en', { n: index + 1 })}</h4>
                                                    {services.length > 1 && (
                                                        <Button type="button" variant="destructive" size="sm" onClick={() => removeService(index)}>
                                                            <Trash2 className="mr-1 h-4 w-4" />
                                                            {t('remove')}
                                                        </Button>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                    <div className="space-y-2">
                                                        <Label htmlFor={`service-name-en-${index}`}>
                                                            {t('as_service_name_en')} <span className="text-red-500">*</span>
                                                        </Label>
                                                        <Input
                                                            id={`service-name-en-${index}`}
                                                            type="text"
                                                            value={service.name_translations.en}
                                                            onChange={(e) => {
                                                                const value = e.target.value;
                                                                const newServices = [...services];
                                                                newServices[index] = {
                                                                    ...newServices[index],
                                                                    name_translations: { ...newServices[index].name_translations, en: value },
                                                                    name: value, // Also update main field
                                                                };
                                                                setServices(newServices);
                                                                setData('services', newServices);
                                                            }}
                                                            placeholder="e.g., Tire Installation, Wheel Balancing"
                                                            className={
                                                                errors[`services.${index}.name_translations.en`] || errors[`services.${index}.name`]
                                                                    ? 'border-red-500'
                                                                    : ''
                                                            }
                                                        />
                                                        {(errors[`services.${index}.name_translations.en`] || errors[`services.${index}.name`]) && (
                                                            <p className="text-sm text-red-500">
                                                                {errors[`services.${index}.name_translations.en`] || errors[`services.${index}.name`]}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor={`service-price-${index}`}>
                                                            {t('sv_price')} <span className="text-red-500">*</span>
                                                        </Label>
                                                        <PriceInput
                                                            id={`service-price-${index}`}
                                                            value={service.price}
                                                            currency={service.currency}
                                                            onValueChange={(v) => handleServiceChange(index, 'price', v)}
                                                            onCurrencyChange={(c) => handleServiceChange(index, 'currency', c)}
                                                            invalid={Boolean(errors[`services.${index}.price`])}
                                                        />
                                                        {errors[`services.${index}.price`] && (
                                                            <p className="text-sm text-red-500">{errors[`services.${index}.price`]}</p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                    {/* Service Image */}
                                                    <div className="space-y-2">
                                                        <ImageUpload
                                                            label={t('as_service_image')}
                                                            value={service.image}
                                                            onChange={(file, url) => {
                                                                const newServices = [...services];
                                                                if (file) {
                                                                    newServices[index] = { ...newServices[index], image: file };
                                                                } else if (url) {
                                                                    newServices[index] = { ...newServices[index], image: url };
                                                                } else {
                                                                    newServices[index] = { ...newServices[index], image: null };
                                                                }
                                                                setServices(newServices);
                                                                setData('services', newServices);
                                                            }}
                                                            error={errors[`services.${index}.image`]}
                                                            placeholder={t('as_service_image_placeholder')}
                                                        />
                                                    </div>

                                                    {/* Service Icon */}
                                                    <div className="space-y-2">
                                                        <IconInput
                                                            label={t('as_service_icon')}
                                                            value={service.icon || ''}
                                                            onChange={(iconName) => {
                                                                const newServices = [...services];
                                                                newServices[index] = { ...newServices[index], icon: iconName };
                                                                setServices(newServices);
                                                                setData('services', newServices);
                                                            }}
                                                            error={errors[`services.${index}.icon`]}
                                                            placeholder="battery-charging, wrench, car..."
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor={`service-desc-en-${index}`}>{t('as_service_desc_en')}</Label>
                                                    <Textarea
                                                        id={`service-desc-en-${index}`}
                                                        value={service.descriptions_translations.en}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            const newServices = [...services];
                                                            newServices[index] = {
                                                                ...newServices[index],
                                                                descriptions_translations: {
                                                                    ...newServices[index].descriptions_translations,
                                                                    en: value,
                                                                },
                                                                descriptions: value, // Also update main field
                                                            };
                                                            setServices(newServices);
                                                            setData('services', newServices);
                                                        }}
                                                        placeholder={t('as_service_desc_placeholder')}
                                                        rows={3}
                                                        className={
                                                            errors[`services.${index}.descriptions_translations.en`] ||
                                                            errors[`services.${index}.descriptions`]
                                                                ? 'border-red-500'
                                                                : ''
                                                        }
                                                    />
                                                    {(errors[`services.${index}.descriptions_translations.en`] ||
                                                        errors[`services.${index}.descriptions`]) && (
                                                        <p className="text-sm text-red-500">
                                                            {errors[`services.${index}.descriptions_translations.en`] ||
                                                                errors[`services.${index}.descriptions`]}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <div className="space-y-0.5">
                                                        <Label className="text-base">{t('as_active_status')}</Label>
                                                        <div className="text-sm text-muted-foreground">{t('as_active_status_hint')}</div>
                                                    </div>
                                                    <Switch
                                                        checked={service.status}
                                                        onCheckedChange={(checked) => handleServiceChange(index, 'status', checked)}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </TabsContent>

                                    {/* Khmer Tab */}
                                    <TabsContent value="km" className="space-y-6">
                                        {services.map((service, index) => (
                                            <div key={index} className="space-y-4 rounded-lg border bg-gray-50 p-6">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-lg font-medium text-gray-900">{t('as_service_n_km', { n: index + 1 })}</h4>
                                                    {services.length > 1 && (
                                                        <Button type="button" variant="destructive" size="sm" onClick={() => removeService(index)}>
                                                            <Trash2 className="mr-1 h-4 w-4" />
                                                            {t('remove')}
                                                        </Button>
                                                    )}
                                                </div>

                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor={`service-name-km-${index}`}>{t('as_service_name_km')}</Label>
                                                        <Input
                                                            id={`service-name-km-${index}`}
                                                            type="text"
                                                            value={service.name_translations.km}
                                                            onChange={(e) => {
                                                                const value = e.target.value;
                                                                const newServices = [...services];
                                                                newServices[index] = {
                                                                    ...newServices[index],
                                                                    name_translations: { ...newServices[index].name_translations, km: value },
                                                                };
                                                                setServices(newServices);
                                                                setData('services', newServices);
                                                            }}
                                                            placeholder="ឧ. ការដំឡើងកង់ ការធ្វើតុល្យភាពកង់"
                                                            className={errors[`services.${index}.name_translations.km`] ? 'border-red-500' : ''}
                                                        />
                                                        {errors[`services.${index}.name_translations.km`] && (
                                                            <p className="text-sm text-red-500">{errors[`services.${index}.name_translations.km`]}</p>
                                                        )}
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor={`service-desc-km-${index}`}>{t('as_service_desc_km')}</Label>
                                                        <Textarea
                                                            id={`service-desc-km-${index}`}
                                                            value={service.descriptions_translations.km}
                                                            onChange={(e) => {
                                                                const value = e.target.value;
                                                                const newServices = [...services];
                                                                newServices[index] = {
                                                                    ...newServices[index],
                                                                    descriptions_translations: {
                                                                        ...newServices[index].descriptions_translations,
                                                                        km: value,
                                                                    },
                                                                };
                                                                setServices(newServices);
                                                                setData('services', newServices);
                                                            }}
                                                            placeholder="ពិពណ៌នាអំពីអ្វីដែលសេវាកម្មនេះរួមបញ្ចូល..."
                                                            rows={3}
                                                            className={
                                                                errors[`services.${index}.descriptions_translations.km`] ? 'border-red-500' : ''
                                                            }
                                                        />
                                                        {errors[`services.${index}.descriptions_translations.km`] && (
                                                            <p className="text-sm text-red-500">
                                                                {errors[`services.${index}.descriptions_translations.km`]}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </TabsContent>
                                </Tabs>

                                <div className="flex justify-center">
                                    <Button type="button" variant="outline" onClick={addService} className="flex items-center gap-2">
                                        <Plus className="h-4 w-4" />
                                        {t('as_add_another_service')}
                                    </Button>
                                </div>
                            </div>

                            <div className="flex justify-end space-x-4 border-t pt-6">
                                <Link href={route('businesses.index')}>
                                    <Button type="button" variant="outline">
                                        {t('as_skip_for_now')}
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing} size="lg">
                                    {processing ? t('as_adding_services') : t('as_add_services')}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
