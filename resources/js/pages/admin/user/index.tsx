import { AdminPage, TablePanel } from '@/components/admin/admin-page';
import DefaultDataTableFilter from '@/components/DefaultDataTableFilter';
import DeleteModal from '@/components/DeleteModal';
import PaginationWrapper from '@/components/PaginationWrapper';
import { Button } from '@/components/ui/button';
import UsersTable from '@/components/users/UsersTable';
import useUsersIndex from '@/hooks/users/use-usersIndex';
import AppLayout from '@/layouts/app-layout';
import { UserIndexProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Index({ users, filters }: UserIndexProps) {
    const { t } = useTranslation();
    const { deletingUser, deleteModalOpen, setDeleteModalOpen, deleting, handleDeleteConfirm, getUserActions, filterConfig } = useUsersIndex();

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('dashboard'), href: '/admin/dashboard' },
                { title: t('users'), href: '/admin/users' },
            ]}
        >
            <Head title={t('users')} />
            <AdminPage
                title={t('users')}
                description={t('ap_users_description', { count: users.total })}
                action={
                    <Button asChild>
                        <Link href={route('users.create')}>
                            <UserPlus className="size-4" />
                            {t('ap_add_user')}
                        </Link>
                    </Button>
                }
            >
                <TablePanel
                    toolbar={<DefaultDataTableFilter filters={filters || {}} config={filterConfig} />}
                    footer={<PaginationWrapper paginatedData={users} />}
                >
                    <UsersTable users={users} getUserActions={getUserActions} />
                </TablePanel>
            </AdminPage>

            <DeleteModal
                open={deleteModalOpen}
                setOpen={setDeleteModalOpen}
                onConfirm={handleDeleteConfirm}
                title={t('ap_delete_user')}
                description={t('ap_delete_user_confirm')}
                itemName={deletingUser?.name}
                confirmText={t('ap_delete_user')}
                processing={deleting}
            />
        </AppLayout>
    );
}
