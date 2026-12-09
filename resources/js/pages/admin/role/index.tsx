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
import { useTranslation } from 'react-i18next';

export default function Index({ roles, permissions, filters }: RoleIndexProps) {
    const { t } = useTranslation();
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
                { title: t('dashboard'), href: '/admin/dashboard' },
                { title: t('roles'), href: '/admin/roles' },
            ]}
        >
            <Head title={t('roles')} />
            <AdminPage
                title={t('roles')}
                description={t('ap_roles_description')}
                action={<CreateRoleModal permissions={permissions} triggerText={t('ap_add_role')} />}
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
                title={t('ap_delete_role')}
                description={t('ap_delete_role_confirm')}
                itemName={deletingRole?.name}
                confirmText={t('ap_delete_role')}
                processing={deleting}
            />
        </AppLayout>
    );
}
