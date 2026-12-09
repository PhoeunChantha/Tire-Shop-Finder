import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface AdminPageProps {
    title: string;
    description?: string;
    eyebrow?: string;
    action?: ReactNode;
    children: ReactNode;
}

/** Shared admin page shell: amber eyebrow, condensed title, right-aligned primary action. */
export function AdminPage({ title, description, eyebrow, action, children }: AdminPageProps) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-[0.2em] text-brand-strong uppercase dark:text-brand">{eyebrow ?? t('as_manage')}</p>
                    <h1 className="font-display text-3xl font-bold uppercase md:text-4xl">{title}</h1>
                    {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
                </div>
                {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
            </header>
            {children}
        </div>
    );
}

interface TablePanelProps {
    toolbar?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
}

/** Filters on top, bordered table, pagination underneath. */
export function TablePanel({ toolbar, footer, children }: TablePanelProps) {
    return (
        <section className="flex flex-col gap-4">
            {toolbar}
            <div className="overflow-hidden rounded-2xl border border-border bg-card">{children}</div>
            {footer}
        </section>
    );
}

type Tone = 'ok' | 'warn' | 'muted' | 'danger';

const toneClass: Record<Tone, string> = {
    ok: 'bg-go/10 text-go ring-go/25',
    warn: 'bg-brand/15 text-brand-strong ring-brand/30 dark:text-brand',
    muted: 'bg-muted text-muted-foreground ring-border',
    danger: 'bg-destructive/10 text-destructive ring-destructive/25',
};

export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${toneClass[tone]}`}
        >
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {children}
        </span>
    );
}

export function TableEmpty({ colSpan, title, hint }: { colSpan: number; title: string; hint?: string }) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-4 py-14 text-center">
                <p className="font-semibold">{title}</p>
                {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
            </td>
        </tr>
    );
}
