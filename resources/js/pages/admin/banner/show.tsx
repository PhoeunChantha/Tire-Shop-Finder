import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Edit, ExternalLink, Globe, ImageIcon, ToggleLeft, ToggleRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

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
    updated_at: string;
}

interface BannerShowProps {
    auth: any;
    banner: Banner;
}

export default function BannerShow({ auth, banner }: BannerShowProps) {
    const { t } = useTranslation();
    const getBannerImageUrl = (banner: Banner) => {
        if (banner.image) {
            return getImageUrl(banner.image, 'banners');
        }
        return null;
    };

    const getStatusBadge = (banner: Banner) => {
        if (banner.is_active) {
            return (
                <Badge className="bg-green-100 text-green-800">
                    <ToggleRight className="mr-1 h-3 w-3" />
                    {t('ap_active')}
                </Badge>
            );
        } else {
            return (
                <Badge className="bg-gray-100 text-gray-800">
                    <ToggleLeft className="mr-1 h-3 w-3" />
                    {t('ap_inactive')}
                </Badge>
            );
        }
    };

    return (
        <AppLayout>
            <Head title={t('ap_banner_title', { title: banner.title })} />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href={route('banners.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                {t('ap_back_to_banners')}
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">{banner.title}</h1>
                            <p className="text-gray-600">{t('ap_banner_details_desc')}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link href={route('banners.edit', banner.id)}>
                            <Button>
                                <Edit className="mr-2 h-4 w-4" />
                                {t('ap_edit_banner')}
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Banner Image */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ImageIcon className="h-5 w-5" />
                                    {t('ap_banner_image')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {getBannerImageUrl(banner) ? (
                                    <div className="space-y-4">
                                        <img
                                            src={getBannerImageUrl(banner)!}
                                            alt={banner.title}
                                            className="h-64 w-full rounded-lg border border-gray-200 object-cover"
                                        />
                                        <div className="text-sm text-gray-600">
                                            <p>{t('ap_image_path', { path: banner.image })}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex h-64 w-full items-center justify-center rounded-lg border border-gray-200 bg-gray-100">
                                        <div className="text-center">
                                            <ImageIcon className="mx-auto mb-4 h-16 w-16 text-gray-400" />
                                            <p className="text-gray-500">{t('ap_no_image_uploaded')}</p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Banner Information */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Globe className="h-5 w-5" />
                                    {t('ap_banner_status')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">{t('ap_status_label')}</span>
                                    {getStatusBadge(banner)}
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">{t('ap_sort_order_label')}</span>
                                    <Badge variant="outline">{banner.sort_order}</Badge>
                                </div>
                                {banner.url && (
                                    <div className="space-y-2">
                                        <span className="text-sm font-medium">{t('ap_link_url_label')}</span>
                                        <a
                                            href={banner.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1 text-sm break-all text-blue-600 hover:text-blue-800"
                                        >
                                            <ExternalLink className="h-3 w-3" />
                                            {banner.url}
                                        </a>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('ap_meta_information')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <span className="text-sm font-medium">{t('ap_created_by_label')}</span>
                                    <p className="text-sm text-gray-600">{banner.creator.name}</p>
                                    <p className="text-sm text-gray-500">{banner.creator.email}</p>
                                </div>
                                <div>
                                    <span className="text-sm font-medium">{t('ap_created_label')}</span>
                                    <p className="text-sm text-gray-600">
                                        {t('ap_date_at_time', {
                                            date: formatDate(banner.created_at),
                                            time: new Date(banner.created_at).toLocaleTimeString(),
                                        })}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-sm font-medium">{t('ap_last_updated_label')}</span>
                                    <p className="text-sm text-gray-600">
                                        {t('ap_date_at_time', {
                                            date: formatDate(banner.updated_at),
                                            time: new Date(banner.updated_at).toLocaleTimeString(),
                                        })}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Banner Content */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Globe className="h-5 w-5" />
                            {t('ap_banner_content')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <div>
                                <h3 className="mb-2 text-lg font-semibold">{banner.title}</h3>
                                {banner.descriptions && <p className="text-gray-600">{banner.descriptions}</p>}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
