import { AdminPage, TablePanel } from '@/components/admin/admin-page';
import DefaultDataTableFilter from '@/components/DefaultDataTableFilter';
import DeleteModal from '@/components/DeleteModal';
import PaginationWrapper from '@/components/PaginationWrapper';
import RolesTable from '@/components/roles/RolesTable';
import useRolesIndex from '@/hooks/roles/use-rolesIndex';
import AppLayout from '@/layouts/app-layout';
import CreateRoleModal from '@/pages/admin/role/create';
import EditRoleModal from '@/pages/admin/role/edit';
import { RoleIndexProps } from '@/types';
import { Head } from '@inertiajs/react';

export default function Index({ roles, permissions, filters }: RoleIndexProps) {
    const {
        editingRole,
        editModalOpen,
        setEditModalOpen,
        deleteModalOpen,
        setDeleteModalOpen,
        deletingRole,
        getRoleActions,
        deleting,
        handleDeleteConfirm,
        filterConfig,
    } = useRolesIndex();

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/admin/dashboard' },
                { title: 'Roles', href: '/admin/roles' },
            ]}
        >
            <Head title="Roles" />
            <AdminPage
                title="Roles"
                description="Group permissions and assign them to users"
                action={<CreateRoleModal permissions={permissions} triggerText="Add Role" />}
            >
                <TablePanel
                    toolbar={<DefaultDataTableFilter filters={filters || {}} config={filterConfig} />}
                    footer={<PaginationWrapper paginatedData={roles} />}
                >
                    <RolesTable roles={roles} getRoleActions={getRoleActions} />
                </TablePanel>
            </AdminPage>

            {/* Edit Role Modal */}
            <EditRoleModal role={editingRole} permissions={permissions} open={editModalOpen} onOpenChange={setEditModalOpen} />

            <DeleteModal
                open={deleteModalOpen}
                setOpen={setDeleteModalOpen}
                onConfirm={handleDeleteConfirm}
                title="Delete Role"
                description="Are you sure you want to delete this role? This action cannot be undone and will remove all associated permissions."
                itemName={deletingRole?.name}
                confirmText="Delete Role"
                processing={deleting}
            />
        </AppLayout>
    );
}
