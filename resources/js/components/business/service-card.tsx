import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type Lang = 'en' | 'km';

/** One service as the owner service endpoints expect it (`name`/`descriptions` mirror English). */
export interface ServiceDraft {
    name: string;
    price: string;
    descriptions: string;
    name_translations: Record<Lang, string>;
    descriptions_translations: Record<Lang, string>;
    status: boolean;
}

export const emptyService = (): ServiceDraft => ({
    name: '',
    price: '',
    descriptions: '',
    name_translations: { en: '', km: '' },
    descriptions_translations: { en: '', km: '' },
    status: true,
});

/** Apply an edit, keeping the plain English fields in sync with the translations. */
export function patchService(
    s: ServiceDraft,
    field: 'name' | 'descriptions' | 'price' | 'status',
    lang: Lang,
    value: string | boolean,
): ServiceDraft {
    if (field === 'price') return { ...s, price: String(value) };
    if (field === 'status') return { ...s, status: Boolean(value) };
    const key = `${field}_translations` as const;
    const translations = { ...s[key], [lang]: String(value) };
    return { ...s, [key]: translations, ...(lang === 'en' ? { [field]: String(value) } : {}) };
}

export function LangToggle({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
    return (
        <div role="tablist" className="inline-flex rounded-lg bg-paper-deep p-1 text-sm font-semibold">
            {(['en', 'km'] as const).map((l) => (
                <button
                    key={l}
                    type="button"
                    role="tab"
                    aria-selected={value === l}
                    onClick={() => onChange(l)}
                    className={cn(
                        'rounded-md px-3 py-1.5 transition-colors',
                        value === l ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink',
                    )}
                >
                    {l === 'en' ? 'English' : 'ខ្មែរ'}
                </button>
            ))}
        </div>
    );
}

export function ServiceCard({
    index,
    value,
    lang,
    errors,
    errorPrefix = '',
    onChange,
    onRemove,
}: {
    index?: number;
    value: ServiceDraft;
    lang: Lang;
    errors: Record<string, string | undefined>;
    /** e.g. `services.0.` on the multi-service form, '' on the edit form */
    errorPrefix?: string;
    onChange: (next: ServiceDraft) => void;
    onRemove?: () => void;
}) {
    const { t } = useTranslation();
    const e = (k: string) => errors[`${errorPrefix}${k}`];
    const id = (k: string) => `svc-${index ?? 'x'}-${k}`;

    return (
        <div className="space-y-4 rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="font-display text-lg font-bold tracking-wide text-ink uppercase">
                    {index !== undefined ? t('sv_service_n', { n: index + 1 }) : t('sv_service')}
                </p>
                {onRemove && (
                    <button
                        type="button"
                        onClick={onRemove}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-ink-soft hover:bg-red-50 hover:text-red-600"
                    >
                        <Trash2 className="size-4" />
                        {t('sv_remove')}
                    </button>
                )}
            </div>

            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px]">
                <label className="block space-y-1.5" htmlFor={id('name')}>
                    <span className="text-sm font-semibold text-ink">
                        {t('sv_name')} ({lang === 'en' ? 'English' : 'ខ្មែរ'}){lang === 'en' && <span className="text-red-600"> *</span>}
                    </span>
                    <Input
                        id={id('name')}
                        value={value.name_translations[lang]}
                        onChange={(ev) => onChange(patchService(value, 'name', lang, ev.target.value))}
                        placeholder={lang === 'en' ? 'Tire installation' : 'ដំឡើងកង់'}
                    />
                    <InputError message={lang === 'en' ? e('name_translations.en') || e('name') : e('name_translations.km')} />
                </label>
                <label className="block space-y-1.5" htmlFor={id('price')}>
                    <span className="text-sm font-semibold text-ink">
                        {t('sv_price')} <span className="text-red-600">*</span>
                    </span>
                    <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-soft">$</span>
                        <Input
                            id={id('price')}
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            min="0"
                            value={value.price}
                            onChange={(ev) => onChange(patchService(value, 'price', lang, ev.target.value))}
                            placeholder="0.00"
                            className="pl-7"
                        />
                    </div>
                    <InputError message={e('price')} />
                </label>
            </div>

            <label className="block space-y-1.5" htmlFor={id('desc')}>
                <span className="text-sm font-semibold text-ink">
                    {t('sv_description')} ({lang === 'en' ? 'English' : 'ខ្មែរ'})
                </span>
                <Textarea
                    id={id('desc')}
                    rows={2}
                    value={value.descriptions_translations[lang]}
                    onChange={(ev) => onChange(patchService(value, 'descriptions', lang, ev.target.value))}
                    placeholder={t('sv_description_ph')}
                />
                <InputError message={e(`descriptions_translations.${lang}`) || (lang === 'en' ? e('descriptions') : undefined)} />
            </label>

            <label className="flex items-center justify-between gap-3 rounded-xl bg-paper-deep px-4 py-3">
                <span>
                    <span className="block text-sm font-semibold text-ink">{t('sv_active')}</span>
                    <span className="block text-xs text-ink-soft">{t('sv_active_hint')}</span>
                </span>
                <Switch checked={value.status} onCheckedChange={(on) => onChange(patchService(value, 'status', lang, on))} />
            </label>
        </div>
    );
}
