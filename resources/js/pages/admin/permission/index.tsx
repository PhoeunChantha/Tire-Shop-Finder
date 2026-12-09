import { AdminPage, TablePanel } from '@/components/admin/admin-page';
import DefaultDataTableFilter from '@/components/DefaultDataTableFilter';
import DeleteModal from '@/components/DeleteModal';
import PaginationWrapper from '@/components/PaginationWrapper';
import PermissionForm from '@/components/permissions/PermissionForm';
import PermissionsTable from '@/components/permissions/PermissionsTable';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import usePermissionForm from '@/hooks/permissions/use-permissionForm';
import usePermissionsIndex from '@/hooks/permissions/use-permissionsIndex';
import AppLayout from '@/layouts/app-layout';
import CreatePermissionModal from '@/pages/admin/permission/create';
import { PermissionIndexProps } from '@/types';
import { Head } from '@inertiajs/react';
import { Shield } from 'lucide-react';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export default function Index({ permissions, filters }: PermissionIndexProps) {
    const { t } = useTranslation();
    const {
        editingPermission,
        editModalOpen,
        setEditModalOpen,
        deletingPermission,
        deleteModalOpen,
        setDeleteModalOpen,
        deleting,
        handleDeleteConfirm,
        getPermissionActions,
        filterConfig,
    } = usePermissionsIndex();

    const editInitialData = editingPermission
        ? {
              name: [editingPermission.name],
          }
        : { name: [''] };

    const {
        data: editData,
        setData: setEditData,
        put,
        processing: editProcessing,
        errors: editErrors,
        reset: resetEditForm,
        nameErrors: editNameErrors,
        handleNameChange: editHandleNameChange,
        addPermission: editAddPermission,
        removePermission: editRemovePermission,
    } = usePermissionForm(editInitialData);

    useEffect(() => {
        if (editingPermission && editModalOpen) {
            setEditData('name', [editingPermission.name]);
        }
    }, [editingPermission, editModalOpen]);

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingPermission) return;

        put(route('permissions.update', editingPermission.id), {
            onSuccess: () => {
                setEditModalOpen(false);
                resetEditForm();
            },
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('dashboard'), href: '/admin/dashboard' },
                { title: t('permissions'), href: '/admin/permissions' },
            ]}
        >
            <Head title={t('permissions')} />
            <AdminPage
                title={t('permissions')}
                description={t('ap_permissions_description')}
                action={<CreatePermissionModal triggerText={t('ap_add_permission')} />}
            >
                <TablePanel
                    toolbar={<DefaultDataTableFilter filters={filters || {}} config={filterConfig} />}
                    footer={<PaginationWrapper paginatedData={permissions} />}
                >
                    <PermissionsTable permissions={permissions} getPermissionActions={getPermissionActions} />
                </TablePanel>
            </AdminPage>

            <DeleteModal
                open={deleteModalOpen}
                setOpen={setDeleteModalOpen}
                onConfirm={handleDeleteConfirm}
                title={t('ap_delete_permission')}
                description={t('ap_delete_permission_confirm')}
                itemName={deletingPermission?.name}
                confirmText={t('ap_delete_permission')}
                processing={deleting}
            />

            {editingPermission && editModalOpen && (
                <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                {t('ap_edit_permission_name', { name: editingPermission.name })}
                            </DialogTitle>
                            <DialogDescription>{t('ap_edit_permission_desc')}</DialogDescription>
                        </DialogHeader>

                        <PermissionForm
                            data={editData}
                            errors={editErrors}
                            processing={editProcessing}
                            onSubmit={handleEditSubmit}
                            submitText={t('ap_update_permission')}
                            isEdit={true}
                            nameErrors={editNameErrors}
                            handleNameChange={editHandleNameChange}
                            addPermission={editAddPermission}
                            removePermission={editRemovePermission}
                        />
                    </DialogContent>
                </Dialog>
            )}
        </AppLayout>
    );
}
