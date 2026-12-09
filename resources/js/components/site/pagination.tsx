import { cn } from '@/lib/utils';
import type { PageLink } from '@/types/site';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Renders Laravel paginator links safely (labels are parsed, never injected as HTML).
 */
export function Pagination({ links }: { links: PageLink[] }) {
    const { t } = useTranslation();
    if (links.length <= 3) return null;

    return (
        <nav aria-label={t('au_pagination')} className="flex flex-wrap items-center justify-center gap-1.5">
            {links.map((link, i) => {
                const isPrev = i === 0;
                const isNext = i === links.length - 1;
                const label = isPrev ? (
                    <ChevronLeft className="size-4" aria-label={t('au_previous')} />
                ) : isNext ? (
                    <ChevronRight className="size-4" aria-label={t('au_next')} />
                ) : (
                    link.label.replace(/&[a-z]+;/g, '').trim()
                );

                const base = 'inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors';

                if (!link.url) {
                    return (
                        <span key={i} className={cn(base, 'text-ink-muted/50')} aria-disabled>
                            {label}
                        </span>
                    );
                }

                return (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll={false}
                        aria-current={link.active ? 'page' : undefined}
                        className={cn(base, link.active ? 'bg-ink text-white' : 'border border-line bg-white text-ink hover:border-ink/30')}
                    >
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
}
