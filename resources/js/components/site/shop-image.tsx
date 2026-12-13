import { getImageUrl } from '@/lib/imageHelper';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { ShopCover } from './shop-cover';

interface ShopImageProps {
    src: string | null;
    alt: string;
    /** Shop name for the drawn cover when alt is empty or not just the name. */
    name?: string;
    className?: string;
    eager?: boolean;
}

/** Lazy shop photo with a drawn cover when there is none (no broken-image icons). */
export function ShopImage({ src, alt, name = alt, className, eager = false }: ShopImageProps) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return <ShopCover name={name} alt={alt} className={className} />;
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
