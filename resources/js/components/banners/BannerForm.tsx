import InputError from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUpload } from '@/components/ui/image-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Globe, ImageIcon, ToggleRight } from 'lucide-react';
import { FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';

interface BannerFormData {
    title_translations: {
        en: string;
        km: string;
    };
    descriptions_translations: {
        en: string;
        km: string;
    };
    image: File | string | null;
    is_active: boolean;
    sort_order: number;
}

interface BannerFormProps {
    data: BannerFormData;
    setData: (field: string, value: unknown) => void;
    errors: Record<string, string>;
    processing: boolean;
    onSubmit: FormEventHandler;
    submitText?: string;
    activeLanguage: 'en' | 'km';
    setActiveLanguage: (lang: 'en' | 'km') => void;
}

export default function BannerForm({ data, setData, errors, processing, onSubmit, submitText, activeLanguage, setActiveLanguage }: BannerFormProps) {
    const { t } = useTranslation();
    const handleLanguageSpecificChange = (field: string, language: string, value: string) => {
        setData(field, {
            ...data[field],
            [language]: value,
        });
    };

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        {t('ap_banner_content')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Tabs value={activeLanguage} onValueChange={(value) => setActiveLanguage(value as 'en' | 'km')}>
                        <TabsList>
                            <TabsTrigger value="en" className="flex items-center gap-2">
                                🇺🇸 English
                            </TabsTrigger>
                            <TabsTrigger value="km" className="flex items-center gap-2">
                                🇰🇭 ខ្មែរ
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="en" className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title_en">{t('ap_title_en')}</Label>
                                <Input
                                    id="title_en"
                                    type="text"
                                    value={data.title_translations?.en || ''}
                                    onChange={(e) => handleLanguageSpecificChange('title_translations', 'en', e.target.value)}
                                    placeholder={t('ap_title_en_placeholder')}
                                />
                                <InputError message={errors['title_translations.en']} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="descriptions_en">{t('ap_description_en')}</Label>
                                <Textarea
                                    id="descriptions_en"
                                    value={data.descriptions_translations?.en || ''}
                                    onChange={(e) => handleLanguageSpecificChange('descriptions_translations', 'en', e.target.value)}
                                    placeholder={t('ap_description_en_placeholder')}
                                    rows={3}
                                />
                                <InputError message={errors['descriptions_translations.en']} />
                            </div>
                        </TabsContent>

                        <TabsContent value="km" className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title_km">{t('ap_title_km')}</Label>
                                <Input
                                    id="title_km"
                                    type="text"
                                    value={data.title_translations?.km || ''}
                                    onChange={(e) => handleLanguageSpecificChange('title_translations', 'km', e.target.value)}
                                    placeholder={t('ap_title_km_placeholder')}
                                />
                                <InputError message={errors['title_translations.km']} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="descriptions_km">{t('ap_description_km')}</Label>
                                <Textarea
                                    id="descriptions_km"
                                    value={data.descriptions_translations?.km || ''}
                                    onChange={(e) => handleLanguageSpecificChange('descriptions_translations', 'km', e.target.value)}
                                    placeholder={t('ap_description_km_placeholder')}
                                    rows={3}
                                />
                                <InputError message={errors['descriptions_translations.km']} />
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ImageIcon className="h-5 w-5" />
                            {t('ap_banner_image')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <ImageUpload
                                label={t('ap_banner_image')}
                                value={data.image}
                                onChange={(file) => setData('image', file)}
                                accept="image/*"
                                maxSize={5 * 1024 * 1024}
                            />
                            <InputError message={errors.image} />
                            <p className="text-sm text-muted-foreground">{t('ap_banner_image_hint')}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Globe className="h-5 w-5" />
                            {t('ap_banner_settings')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="sort_order">{t('ap_sort_order')}</Label>
                            <Input
                                id="sort_order"
                                type="number"
                                min="0"
                                value={data.sort_order || 0}
                                onChange={(e) => setData('sort_order', parseInt(e.target.value) || 0)}
                                placeholder="0"
                            />
                            <InputError message={errors.sort_order} />
                            <p className="text-sm text-muted-foreground">{t('ap_sort_order_hint')}</p>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Switch id="is_active" checked={data.is_active} onCheckedChange={(checked) => setData('is_active', checked)} />
                            <Label htmlFor="is_active" className="flex items-center gap-2">
                                <ToggleRight className="h-4 w-4" />
                                {t('ap_active_banner')}
                            </Label>
                        </div>
                        <InputError message={errors.is_active} />
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end space-x-2">
                <Button type="submit" disabled={processing}>
                    {processing ? t('ap_processing') : (submitText ?? t('ap_create_banner'))}
                </Button>
            </div>
        </form>
    );
}
