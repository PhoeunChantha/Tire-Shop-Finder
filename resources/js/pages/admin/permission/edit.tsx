import PermissionForm from '@/components/permissions/PermissionForm';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import usePermissionForm from '@/hooks/permissions/use-permissionForm';
import { Permission } from '@/types';
import { Edit, Shield } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface EditPermissionModalProps {
    permission: Permission;
    triggerText?: string;
    variant?: 'outline' | 'default' | 'destructive' | 'secondary' | 'ghost' | 'link';
}

export default function EditPermissionModal({ permission, triggerText, variant = 'outline' }: EditPermissionModalProps) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    const initialData = {
        name: permission.name,
        module: permission.module || '',
    };

    const { data, setData, put, processing, errors, reset } = usePermissionForm(initialData);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('permissions.update', permission.id), {
            onSuccess: () => {
                setOpen(false);
            },
        });
    };

    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen);
        if (!newOpen) {
            reset(initialData);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant={variant} size="sm" onClick={() => setOpen(true)}>
                    <Edit className="h-4 w-4" />
                    {triggerText ?? t('ap_edit')}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        {t('ap_edit_permission_name', { name: permission.name })}
                    </DialogTitle>
                    <DialogDescription>{t('ap_edit_permission_desc')}</DialogDescription>
                </DialogHeader>

                <PermissionForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={handleSubmit}
                    submitText={t('ap_update_permission')}
                    isEdit={true}
                />
            </DialogContent>
        </Dialog>
    );
}
