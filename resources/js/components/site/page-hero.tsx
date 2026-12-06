import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface PageHeroProps {
    eyebrow?: string;
    title: ReactNode;
    description?: ReactNode;
    image?: string | null;
    children?: ReactNode;
    className?: string;
    /** Smaller band for results views, so content shows above the fold. */
    compact?: boolean;
}

/** Dark charcoal band used at the top of inner pages. */
export function PageHero({ eyebrow, title, description, image, children, className, compact = false }: PageHeroProps) {
    return (
        <section className={cn('relative isolate overflow-hidden bg-ink text-white', className)}>
            {image ? <img src={image} alt="" aria-hidden className="absolute inset-0 -z-10 size-full object-cover opacity-25" /> : null}
            <div aria-hidden className="absolute inset-0 -z-10 tread-pattern" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1 bg-brand" />

            <div className={cn('site-container', compact ? 'py-8 md:py-10' : 'py-16 md:py-20')}>
                {eyebrow && !compact && (
                    <p className="mb-4 inline-flex animate-rise items-center gap-2 text-xs font-semibold tracking-[0.2em] text-brand uppercase">
                        <span aria-hidden className="h-px w-6 bg-brand" />
                        {eyebrow}
                    </p>
                )}
                <h1
                    className={cn(
                        'max-w-3xl animate-rise leading-[0.95] font-bold uppercase [animation-delay:60ms]',
                        compact ? 'text-3xl md:text-4xl' : 'text-4xl md:text-6xl',
                    )}
                >
                    {title}
                </h1>
                {description && !compact && (
                    <p className="mt-5 max-w-2xl animate-rise text-base leading-relaxed text-white/70 [animation-delay:120ms] md:text-lg">
                        {description}
                    </p>
                )}
                {children && <div className={cn('animate-rise [animation-delay:180ms]', compact ? 'mt-5' : 'mt-8')}>{children}</div>}
            </div>
        </section>
    );
}
