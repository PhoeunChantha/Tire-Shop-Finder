import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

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
        <div
            className={cn(
                'mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
                centered && 'items-center text-center md:flex-col md:items-center',
                className,
            )}
        >
            <div className={cn('max-w-2xl', centered && 'mx-auto')}>
                {eyebrow && (
                    <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-brand-strong uppercase">
                        <span aria-hidden className="h-px w-6 bg-brand-strong" />
                        {eyebrow}
                    </p>
                )}
                <h2 className="text-3xl leading-[1.05] font-bold text-ink uppercase md:text-4xl">{title}</h2>
                {description && <p className="mt-3 text-base leading-relaxed text-ink-soft md:text-lg">{description}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
