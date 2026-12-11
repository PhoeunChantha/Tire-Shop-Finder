import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface DeleteModalProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    onConfirm: () => void;
    title?: string;
    description?: string;
    itemName?: string;
    /** Line under the item name; defaults to "permanently removed". */
    note?: string;
    confirmText?: string;
    processing?: boolean;
}

export default function DeleteModal({
    open,
    setOpen,
    onConfirm,
    title,
    description,
    itemName = '',
    note,
    confirmText,
    processing = false,
}: DeleteModalProps) {
    const { t } = useTranslation();
    const confirmLabel = confirmText ?? t('delete');

    const handleConfirm = () => {
        if (onConfirm) {
            onConfirm();
        }
    };

    const handleClose = () => {
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        {title ?? t('ui_delete_item')}
                    </DialogTitle>
                    <DialogDescription>{description ?? t('ui_delete_item_desc')}</DialogDescription>
                </DialogHeader>

                {itemName && (
                    <div className="rounded-md border border-red-200 bg-red-50 p-4">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                            <span className="font-medium text-red-800">{itemName}</span>
                        </div>
                        <p className="mt-1 text-sm text-red-600">{note ?? t('ui_delete_permanent')}</p>
                    </div>
                )}

                <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={handleClose} disabled={processing}>
                        {t('cancel')}
                    </Button>
                    <Button onClick={handleConfirm} variant="destructive" disabled={processing}>
                        {processing ? `${confirmLabel}...` : confirmLabel}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
