import InputError from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import UploadImage from '@/components/ui/upload-image';
import { getImageUrl } from '@/lib/imageHelper';
import { Role } from '@/types';
import { FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';

interface UserFormProps {
    data: {
        name: string;
        email: string;
        phone: string;
        password: string;
        password_confirmation: string;
        first_name: string;
        last_name: string;
        dob: string;
        address: string;
        image: File | null;
        roles: number[];
    };
    setData: (field: string, value: unknown) => void;
    errors: Record<string, string>;
    processing: boolean;
    roles?: Role[];
    onSubmit: FormEventHandler;
    submitText?: string;
    isEdit?: boolean;
    currentProfile?: string | null;
}

export default function UserForm({
    data,
    setData,
    errors,
    processing,
    roles = [],
    onSubmit,
    submitText,
    isEdit = false,
    currentProfile = null,
}: UserFormProps) {
    const { t } = useTranslation();
    return (
        <form onSubmit={onSubmit} className="grid gap-4" encType="multipart/form-data">
            {/* Name & Email */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <Label htmlFor="name">{t('ap_full_name')}</Label>
                    <Input id="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    <InputError message={errors?.name} />
                </div>

                <div>
                    <Label htmlFor="email">{t('ap_email')}</Label>
                    <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                    <InputError message={errors?.email} />
                </div>
            </div>

            {/* First & Last Name */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <Label htmlFor="first_name">{t('ap_first_name')}</Label>
                    <Input id="first_name" type="text" value={data.first_name} onChange={(e) => setData('first_name', e.target.value)} />
                    <InputError message={errors?.first_name} />
                </div>
                <div>
                    <Label htmlFor="last_name">{t('ap_last_name')}</Label>
                    <Input id="last_name" type="text" value={data.last_name} onChange={(e) => setData('last_name', e.target.value)} />
                    <InputError message={errors?.last_name} />
                </div>
            </div>

            {/* DOB & Phone */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <Label htmlFor="dob">{t('ap_date_of_birth')}</Label>
                    <DatePicker
                        id="dob"
                        value={data.dob ? data.dob.slice(0, 10) : ''}
                        onChange={(value) => setData('dob', value)}
                        placeholder={t('ap_select_dob')}
                        max={new Date().toISOString().slice(0, 10)}
                        invalid={Boolean(errors?.dob)}
                    />
                    <InputError message={errors?.dob} />
                </div>
                <div>
                    <Label htmlFor="phone">{t('ap_phone_number')}</Label>
                    <Input id="phone" type="tel" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                    <InputError message={errors?.phone} />
                </div>
            </div>

            {/* Password fields for create only */}
            {!isEdit && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <Label htmlFor="password">{t('ap_password')}</Label>
                        <Input id="password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} required />
                        <InputError message={errors?.password} />
                    </div>
                    <div>
                        <Label htmlFor="password_confirmation">{t('ap_confirm_password')}</Label>
                        <Input
                            id="password_confirmation"
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            required
                        />
                        <InputError message={errors?.password_confirmation} />
                    </div>
                </div>
            )}

            {/* Role & Status */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <Label htmlFor="role">{t('ap_assign_role')}</Label>
                    <Select value={data.role} onValueChange={(value) => setData('role', value)}>
                        <SelectTrigger>
                            <SelectValue placeholder={t('ap_select_role')} />
                        </SelectTrigger>
                        <SelectContent>
                            {roles.map((role) => (
                                <SelectItem key={role.id} value={role.name}>
                                    {role.display_name || role.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors?.role} />
                </div>

                <div className="flex items-center space-x-2">
                    <Checkbox checked={!!data.status} onCheckedChange={(checked) => setData('status', !!checked)} id="status" />
                    <Label htmlFor="status">{t('ap_active_user')}</Label>
                    <InputError message={errors?.status} />
                </div>
            </div>

            {/* Profile Image & Address */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <UploadImage
                        id="profile"
                        label={t('ap_profile_image')}
                        value={data.profile}
                        currentImage={currentProfile ? getImageUrl(currentProfile, 'users') : null}
                        onChange={(file: File | null) => setData('profile', file)}
                        error={errors?.profile}
                        previewClassName="w-20 h-20 object-cover rounded-full border"
                        maxSize={2}
                    />
                </div>

                <div>
                    <Label htmlFor="address">{t('ap_address')}</Label>
                    <Textarea
                        id="address"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        placeholder={t('ap_enter_full_address')}
                    />
                    <InputError message={errors?.address} />
                </div>
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={processing}>
                    {submitText ?? t('ap_submit')}
                </Button>
            </div>
        </form>
    );
}
