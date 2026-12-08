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

export default function Index({ users, filters }: UserIndexProps) {
    const { deletingUser, deleteModalOpen, setDeleteModalOpen, deleting, handleDeleteConfirm, getUserActions, filterConfig } = useUsersIndex();

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/admin/dashboard' },
                { title: 'Users', href: '/admin/users' },
            ]}
        >
            <Head title="Users" />
            <AdminPage
                title="Users"
                description={`${users.total} accounts · shop owners, customers and admins`}
                action={
                    <Button asChild>
                        <Link href={route('users.create')}>
                            <UserPlus className="size-4" />
                            Add user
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
                title="Delete User"
                description="Are you sure you want to delete this user? This action cannot be undone and will remove all associated data."
                itemName={deletingUser?.name}
                confirmText="Delete User"
                processing={deleting}
            />
        </AppLayout>
    );
}
