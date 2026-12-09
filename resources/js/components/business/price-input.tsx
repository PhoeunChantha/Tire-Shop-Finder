import { useExchangeRate } from '@/hooks/use-exchange-rate';
import { convertedPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export type Currency = 'USD' | 'KHR';

export const CURRENCY_SYMBOL: Record<Currency, string> = { USD: '$', KHR: '៛' };

interface Props {
    id?: string;
    value: string;
    currency: Currency;
    onValueChange: (value: string) => void;
    onCurrencyChange: (currency: Currency) => void;
    invalid?: boolean;
}

/** Price + currency switch (US dollar or Cambodian riel). Riel is whole numbers only. */
export function PriceInput({ id, value, currency, onValueChange, onCurrencyChange, invalid }: Props) {
    const { t } = useTranslation();
    const riel = currency === 'KHR';
    const converted = convertedPrice(value, currency, useExchangeRate());

    return (
        <div className="space-y-1">
            <div
                className={cn(
                    'flex h-10 w-full items-stretch overflow-hidden rounded-md border border-input bg-background shadow-xs focus-within:ring-2 focus-within:ring-ring/50',
                    invalid && 'border-red-500',
                )}
            >
                <span className="flex w-9 shrink-0 items-center justify-center border-r border-input bg-muted/50 font-[Kantumruy_Pro,sans-serif] text-xl leading-none font-semibold text-muted-foreground">
                    {CURRENCY_SYMBOL[currency]}
                </span>
                <input
                    id={id}
                    type="number"
                    inputMode={riel ? 'numeric' : 'decimal'}
                    step={riel ? '100' : '0.01'}
                    min="0"
                    value={value}
                    onChange={(e) => onValueChange(e.target.value)}
                    placeholder={riel ? '40000' : '0.00'}
                    aria-invalid={invalid || undefined}
                    className="min-w-0 flex-1 [appearance:textfield] bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <div
                    role="radiogroup"
                    aria-label={t('sv_currency')}
                    className="flex shrink-0 items-center gap-0.5 border-l border-input bg-muted/40 p-1"
                >
                    {(['USD', 'KHR'] as const).map((c) => (
                        <button
                            key={c}
                            type="button"
                            role="radio"
                            aria-checked={currency === c}
                            title={t(c === 'USD' ? 'sv_currency_usd' : 'sv_currency_khr')}
                            onClick={() => {
                                if (c === currency) return;
                                onCurrencyChange(c);
                                // Riel has no cents: drop decimals when switching to it.
                                if (c === 'KHR' && value.includes('.')) onValueChange(String(Math.round(Number(value))));
                            }}
                            className={cn(
                                'h-full rounded px-2.5 text-xs font-bold transition-colors',
                                currency === c ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <span className="font-[Kantumruy_Pro,sans-serif] text-sm leading-none">{CURRENCY_SYMBOL[c]}</span> {c}
                        </button>
                    ))}
                </div>
            </div>
            {converted && <p className="text-xs text-muted-foreground tabular-nums">{converted}</p>}
        </div>
    );
}
