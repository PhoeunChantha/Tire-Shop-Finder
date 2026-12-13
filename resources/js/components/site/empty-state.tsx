import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Reveal } from './reveal';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description?: string;
    children?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
    return (
        <Reveal className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-brand-soft">
                <Icon aria-hidden className="size-6 text-brand-strong" />
            </span>
            <h3 className="text-2xl font-semibold text-ink">{title}</h3>
            {description && <p className="mx-auto mt-2 max-w-md text-ink-soft">{description}</p>}
            {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
        </Reveal>
    );
}
