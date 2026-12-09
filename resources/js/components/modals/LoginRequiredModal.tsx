import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Link } from '@inertiajs/react';
import { LogIn, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface LoginRequiredModalProps {
    isOpen: boolean;
    onClose: () => void;
    action?: string; // What action they were trying to perform
    redirectUrl?: string; // Where to redirect after login
}

export default function LoginRequiredModal({ isOpen, onClose, action, redirectUrl }: LoginRequiredModalProps) {
    const { t } = useTranslation();
    const loginUrl = redirectUrl ? `/login?redirect=${encodeURIComponent(redirectUrl)}` : '/login';

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <LogIn className="h-5 w-5" />
                        {t('au_login_required')}
                    </DialogTitle>
                    <DialogDescription>{t('au_login_required_body', { action: action ?? t('au_action_continue') })}</DialogDescription>
                </DialogHeader>

                <div className="flex justify-center py-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                        <LogIn className="h-8 w-8 text-blue-600" />
                    </div>
                </div>

                <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
                    <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                        <X className="mr-2 h-4 w-4" />
                        {t('cancel')}
                    </Button>
                    <Button asChild className="w-full sm:w-auto">
                        <Link href={loginUrl}>
                            <LogIn className="mr-2 h-4 w-4" />
                            {t('login')}
                        </Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
