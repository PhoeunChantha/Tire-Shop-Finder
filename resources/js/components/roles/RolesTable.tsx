import ActionButtons from '@/components/action-button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PaginatedData, Role } from '@/types';
import { Shield, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface RolesTableProps {
    roles: PaginatedData<Role & { permissions?: Permission[]; users?: { id: number; name: string; email: string }[] }>;
    getRoleActions: (role: Role) => Array<{
        key: string;
        label: string;
        href?: string;
        onClick?: (role: Role) => void;
        variant?: string;
        className?: string;
    }>;
}

interface Permission {
    id: number;
    name: string;
    display_name: string;
}

export default function RolesTable({ roles, getRoleActions }: RolesTableProps) {
    const { t } = useTranslation();
    return (
        <div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('ap_role_name')}</TableHead>
                        <TableHead>{t('ap_permissions')}</TableHead>
                        <TableHead className="hidden sm:table-cell">{t('ap_users')}</TableHead>
                        <TableHead className="w-[100px]">{t('ap_actions')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {roles.data?.length ? (
                        roles.data.map((role) => (
                            <TableRow key={role.id}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-4 w-4 text-muted-foreground" />
                                        {role.display_name || role.name}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-1">
                                        {role.permissions && role.permissions.length > 0 ? (
                                            role.permissions.slice(0, 3).map((permission) => (
                                                <Badge key={permission.id} variant="secondary" className="text-xs">
                                                    {permission.display_name || permission.name}
                                                </Badge>
                                            ))
                                        ) : (
                                            <Badge variant="outline" className="text-xs">
                                                {t('ap_no_permissions')}
                                            </Badge>
                                        )}
                                        {role.permissions && role.permissions.length > 3 && (
                                            <Badge variant="outline" className="text-xs">
                                                {t('ap_more_count', { count: role.permissions.length - 3 })}
                                            </Badge>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="hidden sm:table-cell">
                                    <div className="flex items-center gap-2">
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">{t('ap_users_count', { count: role.users?.length || 0 })}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <ActionButtons actions={getRoleActions(role)} item={role} layout="dropdown" maxInline={1} />
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center">
                                {t('ap_no_roles_found')}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
