import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { RoleShowProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Edit, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Show({ auth, role }: RoleShowProps) {
    const { t } = useTranslation();
    // Group permissions by module
    const groupedPermissions = role.permissions.reduce((acc: Record<string, any[]>, permission) => {
        const module = permission.module || 'General';
        if (!acc[module]) {
            acc[module] = [];
        }
        acc[module].push(permission);
        return acc;
    }, {});

    return (
        <AppLayout>
            <Head title={t('ap_role_title', { name: role.name })} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Link href={route('roles.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4" />
                                {t('ap_back_to_roles')}
                            </Button>
                        </Link>
                    </div>
                    <Link href={route('roles.edit', role.id)}>
                        <Button>
                            <Edit className="h-4 w-4" />
                            {t('ap_edit_role')}
                        </Button>
                    </Link>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5" />
                            {role.display_name || role.name}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="mb-3 text-lg font-semibold">{t('ap_role_information')}</h3>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_role_name')}</label>
                                    <p className="text-sm">{role.name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_display_name')}</label>
                                    <p className="text-sm">{role.display_name || t('ap_na')}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_guard')}</label>
                                    <p className="text-sm">{role.guard_name}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">{t('ap_created')}</label>
                                    <p className="text-sm">{formatDate(role.created_at)}</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="mb-3 text-lg font-semibold">{t('ap_permissions_count', { count: role.permissions.length })}</h3>

                            {Object.keys(groupedPermissions).length > 0 ? (
                                <div className="space-y-4">
                                    {Object.entries(groupedPermissions).map(([module, permissions]) => (
                                        <div key={module} className="rounded-lg border p-4">
                                            <h4 className="mb-3 text-sm font-medium capitalize">
                                                {module} ({permissions.length})
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {permissions.map((permission: any) => (
                                                    <Badge key={permission.id} variant="secondary">
                                                        {permission.display_name || permission.name}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted-foreground">{t('ap_role_no_permissions')}</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
