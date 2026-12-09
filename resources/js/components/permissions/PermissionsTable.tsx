import ActionButtons from '@/components/action-button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PaginatedData, Permission } from '@/types';
import { Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface PermissionAction {
    key: string;
    label: string;
    href?: string | ((item: unknown) => string);
    onClick?: (item?: unknown) => void;
    variant?: string;
    className?: string;
    disabled?: boolean;
}

interface PermissionsTableProps {
    permissions: PaginatedData<Permission & { roles?: { id: number; name: string }[] }>;
    getPermissionActions: (permission: Permission) => PermissionAction[];
    visibleColumns?: string[];
}

export default function PermissionsTable({ permissions, getPermissionActions, visibleColumns = ['name', 'actions'] }: PermissionsTableProps) {
    const { t } = useTranslation();
    return (
        <div>
            <Table>
                <TableHeader>
                    <TableRow>
                        {visibleColumns.includes('name') && <TableHead>{t('ap_permission_name')}</TableHead>}
                        {visibleColumns.includes('module') && <TableHead>{t('ap_module')}</TableHead>}
                        {visibleColumns.includes('roles') && <TableHead>{t('ap_assigned_roles')}</TableHead>}
                        {visibleColumns.includes('actions') && <TableHead className="w-[100px]">{t('ap_actions')}</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {permissions.data?.length ? (
                        permissions.data.map((permission) => (
                            <TableRow key={permission.id}>
                                {visibleColumns.includes('name') && (
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            <Shield className="h-4 w-4 text-muted-foreground" />
                                            {permission.display_name || permission.name}
                                        </div>
                                    </TableCell>
                                )}
                                {visibleColumns.includes('module') && (
                                    <TableCell>
                                        <Badge variant="secondary" className="text-xs">
                                            {permission.module || t('ap_general')}
                                        </Badge>
                                    </TableCell>
                                )}
                                {visibleColumns.includes('roles') && (
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            {permission.roles && permission.roles.length > 0 ? (
                                                permission.roles.slice(0, 3).map((role) => (
                                                    <Badge key={role.id} variant="outline" className="text-xs">
                                                        {role.name}
                                                    </Badge>
                                                ))
                                            ) : (
                                                <Badge variant="outline" className="text-xs">
                                                    {t('ap_no_roles_assigned')}
                                                </Badge>
                                            )}
                                            {permission.roles && permission.roles.length > 3 && (
                                                <Badge variant="outline" className="text-xs">
                                                    {t('ap_more_count', { count: permission.roles.length - 3 })}
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                )}
                                {visibleColumns.includes('actions') && (
                                    <TableCell>
                                        <ActionButtons actions={getPermissionActions(permission)} item={permission} layout="dropdown" maxInline={1} />
                                    </TableCell>
                                )}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={visibleColumns.length} className="h-24 text-center">
                                {t('ap_no_permissions_found')}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
