import { getImageUrl } from '@/lib/imageHelper';
import { cn } from '@/lib/utils';
import { CircleDot } from 'lucide-react';
import { useState } from 'react';

interface ShopImageProps {
    src: string | null;
    alt: string;
    className?: string;
    eager?: boolean;
}

/** Lazy shop photo with a calm branded fallback (no broken-image icons). */
export function ShopImage({ src, alt, className, eager = false }: ShopImageProps) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className={cn('flex items-center justify-center bg-paper-deep tread-pattern', className)} aria-label={alt} role="img">
                <CircleDot aria-hidden className="size-12 text-ink/15" strokeWidth={1.5} />
            </div>
        );
    }

    return (
        <img
            src={getImageUrl(src, 'businesses')}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailed(true)}
            className={cn('object-cover', className)}
        />
    );
}
