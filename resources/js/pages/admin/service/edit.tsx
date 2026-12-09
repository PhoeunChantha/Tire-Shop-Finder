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
import { Business, Service } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Globe } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface AdminServiceEditProps {
    service: Service;
    business: Business;
}

export default function AdminServiceEdit({ service, business }: AdminServiceEditProps) {
    const { t } = useTranslation();
    const [activeLanguage, setActiveLanguage] = useState<'en' | 'km'>('en');

    const { data, setData, put, processing, errors } = useForm({
        name: service.name || '',
        price: service.price || '',
        currency: (service.currency === 'KHR' ? 'KHR' : 'USD') as Currency,
        descriptions: service.descriptions || '',
        name_translations: service.name_translations || { en: service.name || '', km: '' },
        descriptions_translations: service.descriptions_translations || { en: service.descriptions || '', km: '' },
        status: service.status ?? true,
        image: service.image || (null as File | string | null),
        icon: service.icon || null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('admin.services.update', service.id));
    };

    return (
        <AppLayout>
            <Head title={t('as_edit_service_title', { service: service.name, business: business.name })} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{t('as_edit_service')}</h1>
                        <p className="text-gray-600">{business.name}</p>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Globe className="h-5 w-5" />
                                {t('as_service_details')}
                            </CardTitle>
                            <div className="text-sm text-muted-foreground">{t('as_update_service_desc')}</div>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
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
                                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="name_en">
                                                    {t('as_service_name_en')} <span className="text-red-500">*</span>
                                                </Label>
                                                <Input
                                                    id="name_en"
                                                    type="text"
                                                    value={data.name_translations.en}
                                                    onChange={(e) => {
                                                        const value = e.target.value;
                                                        setData('name_translations', {
                                                            ...data.name_translations,
                                                            en: value,
                                                        });
                                                        setData('name', value);
                                                    }}
                                                    placeholder="e.g., Tire Installation, Wheel Balancing"
                                                    className={errors['name_translations.en'] || errors.name ? 'border-red-500' : ''}
                                                />
                                                {(errors['name_translations.en'] || errors.name) && (
                                                    <p className="text-sm text-red-500">{errors['name_translations.en'] || errors.name}</p>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="price">
                                                    {t('sv_price')} <span className="text-red-500">*</span>
                                                </Label>
                                                <PriceInput
                                                    id="price"
                                                    value={String(data.price)}
                                                    currency={data.currency}
                                                    onValueChange={(v) => setData('price', v)}
                                                    onCurrencyChange={(c) => setData('currency', c)}
                                                    invalid={Boolean(errors.price)}
                                                />
                                                {errors.price && <p className="text-sm text-red-500">{errors.price}</p>}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                            {/* Service Image */}
                                            <div className="space-y-2">
                                                <ImageUpload
                                                    label={t('as_service_image')}
                                                    value={data.image}
                                                    onChange={(file, url) => {
                                                        if (file) {
                                                            setData('image', file);
                                                        } else if (url) {
                                                            setData('image', url);
                                                        } else {
                                                            setData('image', null);
                                                        }
                                                    }}
                                                    error={errors.image}
                                                    placeholder={t('as_service_image_placeholder')}
                                                />
                                            </div>

                                            {/* Service Icon */}
                                            <div className="space-y-2">
                                                <IconInput
                                                    label={t('as_service_icon')}
                                                    value={data.icon || ''}
                                                    onChange={(iconName) => {
                                                        setData('icon', iconName);
                                                    }}
                                                    error={errors.icon}
                                                    placeholder="battery-charging, wrench, car..."
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="descriptions_en">{t('as_service_desc_en')}</Label>
                                            <Textarea
                                                id="descriptions_en"
                                                value={data.descriptions_translations.en}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setData('descriptions_translations', {
                                                        ...data.descriptions_translations,
                                                        en: value,
                                                    });
                                                    setData('descriptions', value);
                                                }}
                                                placeholder={t('as_service_desc_placeholder')}
                                                rows={4}
                                                className={errors['descriptions_translations.en'] || errors.descriptions ? 'border-red-500' : ''}
                                            />
                                            {(errors['descriptions_translations.en'] || errors.descriptions) && (
                                                <p className="text-sm text-red-500">
                                                    {errors['descriptions_translations.en'] || errors.descriptions}
                                                </p>
                                            )}
                                        </div>
                                    </TabsContent>

                                    {/* Khmer Tab */}
                                    <TabsContent value="km" className="space-y-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="name_km">{t('as_service_name_km')}</Label>
                                            <Input
                                                id="name_km"
                                                type="text"
                                                value={data.name_translations.km}
                                                onChange={(e) => {
                                                    setData('name_translations', {
                                                        ...data.name_translations,
                                                        km: e.target.value,
                                                    });
                                                }}
                                                placeholder="ឧ. ការដំឡើងកង់ ការធ្វើតុល្យភាពកង់"
                                                className={errors['name_translations.km'] ? 'border-red-500' : ''}
                                            />
                                            {errors['name_translations.km'] && (
                                                <p className="text-sm text-red-500">{errors['name_translations.km']}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="descriptions_km">{t('as_service_desc_km')}</Label>
                                            <Textarea
                                                id="descriptions_km"
                                                value={data.descriptions_translations.km}
                                                onChange={(e) => {
                                                    setData('descriptions_translations', {
                                                        ...data.descriptions_translations,
                                                        km: e.target.value,
                                                    });
                                                }}
                                                placeholder="ពិពណ៌នាអំពីអ្វីដែលសេវាកម្មនេះរួមបញ្ចូល..."
                                                rows={4}
                                                className={errors['descriptions_translations.km'] ? 'border-red-500' : ''}
                                            />
                                            {errors['descriptions_translations.km'] && (
                                                <p className="text-sm text-red-500">{errors['descriptions_translations.km']}</p>
                                            )}
                                        </div>
                                    </TabsContent>
                                </Tabs>

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">{t('as_active_status')}</Label>
                                        <div className="text-sm text-muted-foreground">{t('as_active_status_hint')}</div>
                                    </div>
                                    <Switch checked={data.status} onCheckedChange={(checked) => setData('status', checked)} />
                                </div>

                                <div className="flex justify-between border-t pt-6">
                                    <Link href={route('businesses.show', business.id)}>
                                        <Button type="button" variant="outline">
                                            <ArrowLeft className="mr-1 h-4 w-4" />
                                            {t('as_back_to_business')}
                                        </Button>
                                    </Link>
                                    <div className="flex space-x-4">
                                        <Button type="button" variant="outline" onClick={() => router.get(route('businesses.show', business.id))}>
                                            {t('cancel')}
                                        </Button>
                                        <Button type="submit" disabled={processing}>
                                            {processing ? t('as_updating') : t('as_update_service')}
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
