import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import { Reveal } from './reveal';

interface SectionHeadingProps {
    eyebrow?: string;
    title: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    align?: 'left' | 'center';
    className?: string;
}

export function SectionHeading({ eyebrow, title, description, action, align = 'left', className }: SectionHeadingProps) {
    const centered = align === 'center';

    return (
        <Reveal
            className={cn(
                'mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
                centered && 'items-center text-center md:flex-col md:items-center',
                className,
            )}
        >
            <div className={cn('max-w-2xl', centered && 'mx-auto')}>
                {eyebrow && <p className="mb-2 font-semibold text-ink-muted">{eyebrow}</p>}
                <h2 className="text-4xl leading-[0.95] font-bold text-balance text-ink uppercase md:text-6xl km:text-3xl km:leading-[1.4] md:km:text-4xl">
                    {title}
                </h2>
                {description && <p className="mt-3 text-base leading-relaxed text-ink-soft md:text-lg">{description}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </Reveal>
    );
}
