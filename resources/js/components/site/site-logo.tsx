import { getImageUrl } from '@/lib/imageHelper';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { useState } from 'react';

interface SiteLogoProps {
    name: string;
    logo: string | null;
    inverted?: boolean;
}

export function SiteLogo({ name, logo, inverted = false }: SiteLogoProps) {
    const [failed, setFailed] = useState(false);

    return (
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={name}>
            {logo && !failed ? (
                <img
                    src={getImageUrl(logo, 'business-settings')}
                    alt=""
                    width={36}
                    height={36}
                    onError={() => setFailed(true)}
                    className="size-9 shrink-0 rounded-full bg-white object-cover"
                />
            ) : (
                // Fallback mark: a stylised tyre
                <span aria-hidden className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-ink ring-2 ring-brand">
                    <span className="size-3 rounded-full bg-brand" />
                </span>
            )}
            <span className={cn('truncate font-display text-xl leading-none font-bold uppercase', inverted ? 'text-white' : 'text-ink')}>{name}</span>
        </Link>
    );
}
