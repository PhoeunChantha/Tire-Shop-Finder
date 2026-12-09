import InputError from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Permission } from '@/types';
import { FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';

interface RoleFormProps {
    permissions: Permission[];
    onSubmit: FormEventHandler;
    submitText?: string;
    isEdit?: boolean;
    // Hook-based props
    data: {
        name: string;
        permissions: number[];
    };
    errors: Record<string, string>;
    processing: boolean;
    nameError: string;
    handleNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePermissionChange: (permissionId: number, checked: boolean) => void;
    handleModuleCheckboxChange: (groupedPermissions: Record<string, Permission[]>, module: string, checked: boolean) => void;
}

export default function RoleForm({
    permissions,
    onSubmit,
    submitText,
    isEdit = false,
    // Hook props
    data,
    errors,
    processing,
    nameError,
    handleNameChange,
    handlePermissionChange,
    handleModuleCheckboxChange,
}: RoleFormProps) {
    const { t } = useTranslation();
    const submitLabel = submitText ?? t('ap_submit');

    // Group permissions by module
    const groupedPermissions = permissions.reduce((acc: Record<string, Permission[]>, permission) => {
        const module = permission.module || 'General';
        if (!acc[module]) {
            acc[module] = [];
        }
        acc[module].push(permission);
        return acc;
    }, {});

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="name">{t('ap_role_name')}</Label>
                <Input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={handleNameChange}
                    placeholder={t('ap_role_name_placeholder')}
                    disabled={processing}
                    required
                />
                {nameError && <p className="text-sm text-blue-600">{nameError}</p>}
                <InputError message={errors?.name} />
                <p className="text-xs text-muted-foreground">{t('ap_role_name_hint')}</p>
            </div>

            {Object.keys(groupedPermissions).length > 0 && (
                <div className="space-y-4">
                    <Label>{t('ap_permissions')}</Label>
                    <div className="grid max-h-64 grid-cols-2 gap-4 overflow-y-auto rounded-lg border p-4 sm:grid-cols-2">
                        {Object.entries(groupedPermissions).map(([module, perms]) => (
                            <div key={module} className="space-y-2">
                                <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-700 capitalize">
                                    <Checkbox
                                        id={`permission-${module}`}
                                        checked={data.permissions.some((id) => perms.some((permission) => permission.id === id))}
                                        onCheckedChange={(checked) => handleModuleCheckboxChange(groupedPermissions, module, !!checked)}
                                        disabled={processing}
                                    />
                                    <Label htmlFor={`permission-${module}`} className="cursor-pointer text-sm font-semibold text-black capitalize">
                                        {module}
                                    </Label>
                                </h3>
                                <div className="grid grid-cols-1 gap-2 border-l-2 border-gray-100 pl-4">
                                    {perms.map((permission) => (
                                        <div key={permission.id} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={`permission-${permission.id}`}
                                                checked={data.permissions.includes(permission.id)}
                                                onCheckedChange={(checked) => handlePermissionChange(permission.id, !!checked)}
                                                disabled={processing}
                                            />
                                            <Label htmlFor={`permission-${permission.id}`} className="cursor-pointer text-sm font-normal">
                                                {permission.display_name}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    <InputError message={errors?.permissions} />
                </div>
            )}

            <div className="flex justify-end">
                <Button type="submit" disabled={processing || !data.name.trim()}>
                    {processing ? `${submitLabel}...` : submitLabel}
                </Button>
            </div>
        </form>
    );
}
