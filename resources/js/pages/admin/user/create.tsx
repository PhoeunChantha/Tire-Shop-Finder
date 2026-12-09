import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import UserForm from '@/components/users/UserForm';
import useUserForm from '@/hooks/users/use-userForm';
import AppLayout from '@/layouts/app-layout';
import { UserCreateProps } from '@/types';
import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

export default function Create({ roles = [] }: UserCreateProps) {
    const { t } = useTranslation();
    const { data, setData, submitCreate, processing, errors } = useUserForm();
    return (
        <AppLayout>
            <Head title={t('ap_add_user')} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>{t('ap_add_new_user')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UserForm
                            data={data}
                            setData={setData}
                            errors={errors}
                            processing={processing}
                            roles={roles}
                            onSubmit={submitCreate}
                            submitText={t('ap_create_user')}
                        />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
