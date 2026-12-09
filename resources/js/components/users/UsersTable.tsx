import ActionButtons from '@/components/action-button';
import { StatusPill } from '@/components/admin/admin-page';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import { getImageUrl } from '@/lib/imageHelper';
import { PaginatedData, User } from '@/types';
import { Calendar, Mail, User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface UsersTableProps {
    users: PaginatedData<User>;
    getUserActions: (user: User) => Array<{
        key: string;
        label: string;
        href?: string;
        onClick?: (user: User) => void;
        variant?: string;
        className?: string;
    }>;
}

export default function UsersTable({ users, getUserActions }: UsersTableProps) {
    const { t } = useTranslation();
    return (
        <div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('ap_user')}</TableHead>
                        <TableHead className="hidden xl:table-cell">{t('ap_email')}</TableHead>
                        <TableHead className="hidden sm:table-cell">{t('ap_status')}</TableHead>
                        <TableHead className="hidden lg:table-cell">{t('ap_created')}</TableHead>
                        <TableHead className="w-[100px] text-right">{t('ap_actions')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.data?.length ? (
                        users.data.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={user.profile ? getImageUrl(user.profile, 'users') : undefined} alt={user.name} />
                                            <AvatarFallback>
                                                <UserIcon className="h-4 w-4" />
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <div className="font-medium">{user.name}</div>
                                            <div className="max-w-48 truncate text-xs text-muted-foreground xl:hidden">{user.email}</div>
                                            <div className="mt-1 sm:hidden">
                                                {user.email_verified_at ? (
                                                    <StatusPill tone="ok">{t('ap_verified')}</StatusPill>
                                                ) : (
                                                    <StatusPill tone="muted">{t('ap_unverified')}</StatusPill>
                                                )}
                                            </div>
                                            {user.first_name && user.last_name && (
                                                <div className="hidden text-sm text-muted-foreground xl:block">
                                                    {user.first_name} {user.last_name}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="hidden xl:table-cell">
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        {user.email}
                                    </div>
                                </TableCell>
                                <TableCell className="hidden sm:table-cell">
                                    {user.email_verified_at ? (
                                        <StatusPill tone="ok">{t('ap_verified')}</StatusPill>
                                    ) : (
                                        <StatusPill tone="muted">{t('ap_unverified')}</StatusPill>
                                    )}
                                </TableCell>
                                <TableCell className="hidden whitespace-nowrap lg:table-cell">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Calendar className="h-4 w-4" />
                                        {formatDate(user.created_at)}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex justify-end">
                                        <ActionButtons actions={getUserActions(user)} item={user} layout="inline" maxInline={2} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                {t('ap_no_users_found')}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
