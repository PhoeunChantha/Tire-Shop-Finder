import { cn } from '@/lib/utils';
import { Star } from 'lucide-react';

interface RatingStarsProps {
    value: number;
    size?: 'sm' | 'md';
    className?: string;
}

const STARS = [1, 2, 3, 4, 5] as const;

export function RatingStars({ value, size = 'sm', className }: RatingStarsProps) {
    const rounded = Math.round(value);
    const px = size === 'sm' ? 'size-3.5' : 'size-5';

    return (
        <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${value.toFixed(1)} / 5`}>
            {STARS.map((s) => (
                <Star
                    key={s}
                    aria-hidden
                    className={cn(px, s <= rounded ? 'fill-brand text-brand' : 'fill-line text-line dark:fill-white/15 dark:text-white/15')}
                />
            ))}
        </span>
    );
}
