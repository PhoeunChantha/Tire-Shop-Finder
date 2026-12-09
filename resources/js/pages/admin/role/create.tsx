import RoleForm from '@/components/roles/RoleForm';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import useRoleForm from '@/hooks/roles/use-roleForm';
import { Permission } from '@/types';
import { Plus, UserCog } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface CreateRoleModalProps {
    permissions: Permission[];
    triggerText?: string;
}

export default function CreateRoleModal({ permissions, triggerText }: CreateRoleModalProps) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset, nameError, handleNameChange, handlePermissionChange, handleModuleCheckboxChange } =
        useRoleForm();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('roles.store'), {
            onSuccess: () => {
                setOpen(false);
                reset();
            },
        });
    };

    const handleClose = () => {
        setOpen(false);
        reset();
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button onClick={() => setOpen(true)}>
                    <Plus className="h-4 w-4" />
                    {triggerText ?? t('ap_create_role')}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] w-[600px] max-w-[600px] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UserCog className="h-5 w-5" />
                        {t('ap_create_new_role')}
                    </DialogTitle>
                    <DialogDescription>{t('ap_create_role_desc')}</DialogDescription>
                </DialogHeader>

                <RoleForm
                    data={data}
                    errors={errors}
                    processing={processing}
                    permissions={permissions}
                    onSubmit={handleSubmit}
                    submitText={t('ap_create_role')}
                    nameError={nameError}
                    handleNameChange={handleNameChange}
                    handlePermissionChange={handlePermissionChange}
                    handleModuleCheckboxChange={handleModuleCheckboxChange}
                />
            </DialogContent>
        </Dialog>
    );
}
