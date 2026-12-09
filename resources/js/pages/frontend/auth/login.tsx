import InputError from '@/components/input-error';
import SocialLoginButtons from '@/components/social-login-buttons';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { t } = useTranslation();

    return (
        <AuthLayout title={t('au_welcome_back')} description={t('au_login_desc')}>
            <Head title={t('au_log_in')} />

            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-semibold tracking-tight">{t('au_login_title')}</CardTitle>
                    <CardDescription>{t('au_login_card_desc')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {status && <div className="mb-4 text-center text-sm font-medium text-green-600">{status}</div>}

                    <Form method="post" action={route('login')} resetOnSuccess={['password']} className="space-y-4">
                        {({ processing, errors }) => (
                            <>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="email">{t('email_address')}</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="email"
                                            placeholder="email@example.com"
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center">
                                            <Label htmlFor="password">{t('au_password')}</Label>
                                            {canResetPassword && (
                                                <TextLink href={route('password.request')} className="ml-auto text-sm" tabIndex={5}>
                                                    {t('au_forgot_password_q')}
                                                </TextLink>
                                            )}
                                        </div>
                                        <Input
                                            id="password"
                                            type="password"
                                            name="password"
                                            required
                                            tabIndex={2}
                                            autoComplete="current-password"
                                            placeholder={t('au_password')}
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="flex items-center space-x-3">
                                        <Checkbox id="remember" name="remember" tabIndex={3} />
                                        <Label htmlFor="remember">{t('au_remember_me')}</Label>
                                    </div>

                                    <Button type="submit" className="w-full" tabIndex={4} disabled={processing}>
                                        {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                        {t('au_log_in')}
                                    </Button>
                                </div>

                                <SocialLoginButtons />

                                <div className="text-center text-sm text-muted-foreground">
                                    {t('au_no_account')}{' '}
                                    <TextLink href={route('register')} tabIndex={6}>
                                        {t('au_sign_up')}
                                    </TextLink>
                                </div>
                            </>
                        )}
                    </Form>
                </CardContent>
            </Card>
        </AuthLayout>
    );
}
