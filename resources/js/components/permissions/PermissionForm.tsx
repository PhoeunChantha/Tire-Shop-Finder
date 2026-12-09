import InputError from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Minus, Plus } from 'lucide-react';
import { FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';

interface PermissionFormProps {
    onSubmit: FormEventHandler;
    submitText?: string;
    isEdit?: boolean;
    // Hook-based props
    data: {
        name: string[];
    };
    errors: Record<string, unknown>;
    processing: boolean;
    nameErrors: string[];
    handleNameChange: (index: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    addPermission: () => void;
    removePermission: (index: number) => void;
}

export default function PermissionForm({
    onSubmit,
    submitText,
    isEdit = false,
    // Hook props
    data,
    errors,
    processing,
    nameErrors,
    handleNameChange,
    addPermission,
    removePermission,
}: PermissionFormProps) {
    const { t } = useTranslation();
    const submitLabel = submitText ?? t('ap_submit');
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="space-y-4">
                {data.name.map((name, index) => (
                    <div key={index} className="permission-item flex items-start gap-4">
                        <div className="flex-1 space-y-2">
                            <Label htmlFor={`name-${index}`}>
                                {t('ap_permission_name')} {data.name.length > 1 ? `#${index + 1}` : ''}
                            </Label>
                            <Input
                                id={`name-${index}`}
                                type="text"
                                value={name}
                                onChange={(e) => handleNameChange(index, e)}
                                placeholder={t('ap_permission_name_placeholder')}
                                disabled={processing}
                            />
                            {nameErrors[index] && <p className="text-sm text-red-600">{nameErrors[index]}</p>}
                            <InputError message={errors?.name?.[index]} />
                            {index === 0 && <p className="text-xs text-muted-foreground">{t('ap_permission_name_hint')}</p>}
                        </div>

                        {!isEdit && (
                            <div className="mt-6 flex gap-2">
                                {index === data.name.length - 1 && (
                                    <Button type="button" onClick={addPermission} variant="outline">
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                )}

                                {data.name.length > 1 && (
                                    <Button type="button" onClick={() => removePermission(index)} variant="outline">
                                        <Minus className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={processing || data.name.length === 0 || data.name.some((name) => !name.trim())}>
                    {processing ? `${submitLabel}...` : submitLabel}
                </Button>
            </div>
        </form>
    );
}
