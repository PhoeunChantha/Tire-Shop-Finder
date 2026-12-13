import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import { RoadLine, Tire } from './tire';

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
            {!image && !compact && (
                <div aria-hidden className="absolute inset-y-0 right-0 -z-10 hidden w-[30%] lg:block">
                    <div className="hero-panel absolute inset-0 bg-brand" />
                    <Tire enter className="absolute -bottom-24 left-[14%] w-[26rem]" />
                </div>
            )}
            <RoadLine className="absolute inset-x-0 bottom-0" />

            <div className={cn('site-container', compact ? 'py-8 md:py-10' : 'py-16 md:py-20')}>
                {eyebrow && !compact && <p className="mb-3 animate-rise font-semibold text-brand">{eyebrow}</p>}
                <h1
                    className={cn(
                        'max-w-3xl animate-rise leading-[0.95] font-bold text-balance uppercase [animation-delay:60ms] km:leading-[1.4]',
                        compact ? 'text-3xl md:text-4xl' : 'text-5xl md:text-7xl km:text-4xl md:km:text-5xl',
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
