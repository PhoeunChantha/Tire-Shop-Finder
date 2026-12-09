import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { router, useForm } from '@inertiajs/react';
import { Star } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ReviewFormProps {
    isOpen: boolean;
    onClose: () => void;
    businessId: number;
    businessName: string;
}

export default function ReviewForm({ isOpen, onClose, businessId, businessName }: ReviewFormProps) {
    const { t } = useTranslation();
    const [rating, setRating] = useState<number>(0);
    const [hoverRating, setHoverRating] = useState<number>(0);

    const { data, setData, processing, errors, reset } = useForm({
        comment: '',
        rate: '',
        business_id: businessId,
        device_id: navigator.userAgent || 'unknown',
        user_id: '', // Will be set by backend if user is authenticated
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (rating === 0) {
            toast.warning(t('au_rating_required'));
            return;
        }

        // Create submission data with current rating
        const submitData = {
            comment: data.comment,
            rate: rating.toString(),
            business_id: businessId,
            device_id: data.device_id,
            user_id: data.user_id,
        };

        router.post('/reviews', submitData, {
            onSuccess: () => {
                reset();
                setRating(0);
                setHoverRating(0);
                onClose();
            },
            onError: (errors) => {
                console.error('Review submission error:', errors);
                if (Object.keys(errors).length > 0) {
                    const errorMessages = Object.values(errors).join('\n');
                    toast.error(t('au_review_error_detail', { errors: errorMessages }));
                } else {
                    toast.error(t('au_review_error'));
                }
            },
        });
    };

    const handleClose = () => {
        reset();
        setRating(0);
        setHoverRating(0);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-h-[90vh] w-[95vw] max-w-[500px] overflow-y-auto sm:mx-0">
                <DialogHeader className="pb-4">
                    <DialogTitle className="text-lg leading-tight sm:text-xl">{t('au_review_title', { name: businessName })}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 px-1 sm:space-y-6">
                    {/* Rating Stars */}
                    <div className="space-y-3">
                        <Label htmlFor="rating" className="text-sm font-medium">
                            {t('rating')} <span className="text-red-500">*</span>
                        </Label>
                        <div className="flex flex-col items-center space-y-3">
                            <div className="flex flex-row items-center justify-center gap-2 sm:gap-3">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className="rounded p-1 transition-transform hover:scale-110 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => setRating(star)}
                                        onTouchStart={() => setHoverRating(star)}
                                        onTouchEnd={() => setHoverRating(0)}
                                    >
                                        <Star
                                            className={`h-8 w-8 transition-colors sm:h-10 sm:w-10 md:h-12 md:w-12 ${
                                                star <= (hoverRating || rating) ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300'
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                            {rating > 0 && (
                                <div className="text-center">
                                    <span className="text-sm font-medium text-gray-600 sm:text-base">
                                        {t('au_stars_of_five', { count: rating })}
                                        <span className="block text-xs text-gray-500 sm:ml-1 sm:inline sm:text-sm">
                                            {rating === 1 && t('au_rating_poor')}
                                            {rating === 2 && t('au_rating_fair')}
                                            {rating === 3 && t('au_rating_good')}
                                            {rating === 4 && t('au_rating_very_good')}
                                            {rating === 5 && t('au_rating_excellent')}
                                        </span>
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Comment */}
                    <div className="space-y-3">
                        <Label htmlFor="comment" className="text-sm font-medium">
                            {t('au_your_review_optional')}
                        </Label>
                        <Textarea
                            id="comment"
                            placeholder={t('au_review_placeholder')}
                            value={data.comment}
                            onChange={(e) => setData('comment', e.target.value)}
                            className="min-h-[80px] resize-none text-sm sm:min-h-[100px] sm:text-base"
                        />
                        {errors.comment && <p className="mt-1 text-sm text-red-600">{errors.comment}</p>}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            className="order-2 h-10 flex-1 text-sm sm:order-1 sm:h-11 sm:text-base"
                        >
                            {t('cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing || rating === 0}
                            className="order-1 h-10 flex-1 text-sm sm:order-2 sm:h-11 sm:text-base"
                        >
                            {processing ? t('au_submitting') : t('submit_review')}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
