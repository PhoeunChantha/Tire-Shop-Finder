import { dateLocale } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface DatePickerProps {
    id?: string;
    /** ISO date `YYYY-MM-DD` or empty. */
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    /** Inclusive bounds, `YYYY-MM-DD`. */
    min?: string;
    max?: string;
    className?: string;
    invalid?: boolean;
}

/** i18n keys; translated at render. */
const WEEKDAYS = ['ui_wd_su', 'ui_wd_mo', 'ui_wd_tu', 'ui_wd_we', 'ui_wd_th', 'ui_wd_fr', 'ui_wd_sa'];
const MONTHS = [
    'ui_month_jan',
    'ui_month_feb',
    'ui_month_mar',
    'ui_month_apr',
    'ui_month_may',
    'ui_month_jun',
    'ui_month_jul',
    'ui_month_aug',
    'ui_month_sep',
    'ui_month_oct',
    'ui_month_nov',
    'ui_month_dec',
];

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const todayIso = () => {
    const t = new Date();
    return toIso(t.getFullYear(), t.getMonth(), t.getDate());
};
function parse(iso: string): { y: number; m: number; d: number } | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
    return match ? { y: +match[1], m: +match[2] - 1, d: +match[3] } : null;
}

/** Styled date field with a calendar popover (month/year jump, keyboard Escape to close). */
export function DatePicker({ id, value, onChange, placeholder, min = '1900-01-01', max, className, invalid }: DatePickerProps) {
    const { t } = useTranslation();
    const autoId = useId();
    const fieldId = id ?? autoId;
    const selected = parse(value);
    const maxDate = parse(max ?? '2100-12-31')!;
    const minDate = parse(min)!;

    const initial = selected ?? (max ? maxDate : parse(todayIso())!);
    const [open, setOpen] = useState(false);
    const [view, setView] = useState({ y: initial.y, m: initial.m });
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const close = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
        const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', esc);
        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', esc);
        };
    }, [open]);

    const toggle = () => {
        if (!open && selected) setView({ y: selected.y, m: selected.m });
        setOpen((o) => !o);
    };

    const shift = (step: number) =>
        setView(({ y, m }) => {
            const next = m + step;
            return { y: y + Math.floor(next / 12), m: ((next % 12) + 12) % 12 };
        });

    const first = new Date(view.y, view.m, 1).getDay();
    const days = new Date(view.y, view.m + 1, 0).getDate();
    const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
    const today = todayIso();
    const inRange = (iso: string) => iso >= min && iso <= (max ?? '2100-12-31');
    const years = Array.from({ length: maxDate.y - minDate.y + 1 }, (_, i) => maxDate.y - i);

    const label = selected
        ? new Date(selected.y, selected.m, selected.d).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'long', year: 'numeric' })
        : '';

    return (
        <div ref={root} className={cn('relative', className)}>
            <button
                id={fieldId}
                type="button"
                onClick={toggle}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-invalid={invalid || undefined}
                className={cn(
                    'flex h-9 w-full items-center gap-2 rounded-md border border-input bg-transparent px-3 text-left text-sm shadow-xs transition-[color,box-shadow] outline-none',
                    'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
                    invalid && 'border-destructive',
                    open && 'border-ring ring-[3px] ring-ring/50',
                )}
            >
                <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
                <span className={cn('flex-1 truncate', !label && 'text-muted-foreground')}>{label || placeholder || t('ui_select_date')}</span>
                {value && (
                    <span
                        role="button"
                        tabIndex={-1}
                        aria-label={t('ui_clear_date')}
                        onClick={(e) => {
                            e.stopPropagation();
                            onChange('');
                        }}
                        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                        <X className="size-3.5" />
                    </span>
                )}
            </button>

            {open && (
                <div role="dialog" aria-label={t('ui_choose_date')} className="absolute top-full left-0 z-50 mt-2 w-72 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-lg">
                    <div className="mb-2 flex items-center gap-1">
                        <NavBtn label={t('ui_prev_month')} onClick={() => shift(-1)}>
                            <ChevronLeft className="size-4" />
                        </NavBtn>
                        <select
                            aria-label={t('ui_month')}
                            value={view.m}
                            onChange={(e) => setView((v) => ({ ...v, m: +e.target.value }))}
                            className="h-8 flex-1 rounded-md border border-input bg-transparent px-1.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                        >
                            {MONTHS.map((name, i) => (
                                <option key={name} value={i}>
                                    {t(name)}
                                </option>
                            ))}
                        </select>
                        <select
                            aria-label={t('ui_year')}
                            value={view.y}
                            onChange={(e) => setView((v) => ({ ...v, y: +e.target.value }))}
                            className="h-8 w-20 rounded-md border border-input bg-transparent px-1.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                        >
                            {years.map((y) => (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            ))}
                        </select>
                        <NavBtn label={t('ui_next_month')} onClick={() => shift(1)}>
                            <ChevronRight className="size-4" />
                        </NavBtn>
                    </div>

                    <div className="grid grid-cols-7 gap-0.5 text-center">
                        {WEEKDAYS.map((d) => (
                            <span key={d} className="py-1 text-[11px] font-semibold text-muted-foreground uppercase">
                                {t(d)}
                            </span>
                        ))}
                        {cells.map((day, i) => {
                            if (!day) return <span key={`b${i}`} />;
                            const iso = toIso(view.y, view.m, day);
                            const isSelected = iso === value?.slice(0, 10);
                            const disabled = !inRange(iso);
                            return (
                                <button
                                    key={iso}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => {
                                        onChange(iso);
                                        setOpen(false);
                                    }}
                                    className={cn(
                                        'h-8 rounded-md text-sm tabular-nums transition-colors',
                                        isSelected
                                            ? 'bg-primary font-semibold text-primary-foreground'
                                            : 'hover:bg-muted',
                                        !isSelected && iso === today && 'font-semibold text-brand-strong ring-1 ring-brand ring-inset dark:text-brand',
                                        disabled && 'pointer-events-none opacity-30',
                                    )}
                                >
                                    {day}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

function NavBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
            {children}
        </button>
    );
}
