import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { PermissionShowProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Edit, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Show({ auth, permission }: PermissionShowProps) {
    const { t } = useTranslation();
    return (
        <AppLayout>
            <Head title={t('ap_permission_title', { name: permission.name })} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Link href={route('permissions.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4" />
                                {t('ap_back_to_permissions')}
                            </Button>
                        </Link>
                    </div>
                    <Link href={route('permissions.edit', permission.id)}>
                        <Button>
                            <Edit className="h-4 w-4" />
                            {t('ap_edit_permission')}
                        </Button>
                    </Link>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5" />
                            {permission.display_name || permission.name}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="mb-3 text-lg font-semibold">{t('ap_permission_information')}</h3>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_permission_name')}</label>
                                    <p className="text-sm">{permission.name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_display_name')}</label>
                                    <p className="text-sm">{permission.display_name || t('ap_na')}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_module')}</label>
                                    <p className="text-sm">
                                        {permission.module ? <Badge variant="secondary">{permission.module}</Badge> : t('ap_general')}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_guard')}</label>
                                    <p className="text-sm">{permission.guard_name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_created')}</label>
                                    <p className="text-sm">{formatDate(permission.created_at)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_last_updated')}</label>
                                    <p className="text-sm">{formatDate(permission.updated_at)}</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
