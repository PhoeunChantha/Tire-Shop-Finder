import RoleForm from '@/components/roles/RoleForm';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import useRoleForm from '@/hooks/roles/use-roleForm';
import { Permission, Role } from '@/types';
import { UserCog } from 'lucide-react';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface EditRoleModalProps {
    role: Role | null;
    permissions: Permission[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function EditRoleModal({ role, permissions, open, onOpenChange }: EditRoleModalProps) {
    const { t } = useTranslation();
    const initialData = role
        ? {
              name: role.name,
              permissions: role.permissions?.map((p) => p.id) || [],
          }
        : { name: '', permissions: [] };

    const { data, setData, put, processing, errors, reset, nameError, handleNameChange, handlePermissionChange, handleModuleCheckboxChange } =
        useRoleForm(initialData);

    // Update form data when role changes
    useEffect(() => {
        if (role && open) {
            setData({
                name: role.name,
                permissions: role.permissions?.map((p) => p.id) || [],
            });
        }
    }, [role, open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!role) return;

        put(route('roles.update', role.id), {
            onSuccess: () => {
                onOpenChange(false);
                reset();
            },
        });
    };

    const handleClose = () => {
        onOpenChange(false);
        reset();
    };

    if (!role) return null;

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UserCog className="h-5 w-5" />
                        {t('ap_edit_role_name', { name: role.name })}
                    </DialogTitle>
                    <DialogDescription>{t('ap_edit_role_desc')}</DialogDescription>
                </DialogHeader>
                <RoleForm
                    data={data}
                    errors={errors}
                    processing={processing}
                    permissions={permissions}
                    onSubmit={handleSubmit}
                    submitText={t('ap_update_role')}
                    isEdit={true}
                    nameError={nameError}
                    handleNameChange={handleNameChange}
                    handlePermissionChange={handlePermissionChange}
                    handleModuleCheckboxChange={handleModuleCheckboxChange}
                />
            </DialogContent>
        </Dialog>
    );
}
