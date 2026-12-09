import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import UploadImage from '@/components/ui/upload-image';
import { DEFAULT_KHR_RATE, parseRate } from '@/hooks/use-exchange-rate';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { BusinessSettingFormProps } from '@/types/business-setting';
import {
    BarChart3,
    Building2,
    Coins,
    Eye,
    EyeOff,
    ImageIcon,
    KeyRound,
    Loader2,
    Mail,
    MapPin,
    MessageCircle,
    Palette,
    Phone,
    Plus,
    Send,
    Share2,
    Trash2,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type Lang = 'en' | 'km';
type SectionId = 'general' | 'branding' | 'banners' | 'contact' | 'currency' | 'social' | 'stats' | 'login';

const SECTIONS: { id: SectionId; labelKey: string; hintKey: string; icon: LucideIcon }[] = [
    { id: 'general', labelKey: 'st_general', hintKey: 'st_general_hint', icon: Building2 },
    { id: 'branding', labelKey: 'st_branding', hintKey: 'st_branding_hint', icon: Palette },
    { id: 'banners', labelKey: 'st_page_banners', hintKey: 'st_page_banners_hint', icon: ImageIcon },
    { id: 'contact', labelKey: 'st_contact', hintKey: 'st_contact_hint', icon: Phone },
    { id: 'currency', labelKey: 'st_currency', hintKey: 'st_currency_hint', icon: Coins },
    { id: 'social', labelKey: 'st_social_links', hintKey: 'st_social_links_hint', icon: Share2 },
    { id: 'stats', labelKey: 'st_statistics', hintKey: 'st_statistics_hint', icon: BarChart3 },
    { id: 'login', labelKey: 'st_social_login', hintKey: 'st_social_login_hint', icon: KeyRound },
];

type CustomLinks = Record<string, { name: string; url: string }>;

/** Business settings: section menu on the left, one focused card at a time, sticky save bar. */
export default function BusinessSettingForm({ data, setData, errors, processing, onSubmit, submitText }: BusinessSettingFormProps): ReactElement {
    const { t } = useTranslation();
    const [section, setSection] = useState<SectionId>('general');
    const [lang, setLang] = useState<Lang>('en');
    const err = (errors ?? {}) as Record<string, string | undefined>;

    const value = (key: string): string => {
        const v = data.type?.[key];
        return v === null || v === undefined ? '' : String(v);
    };
    const set = (key: string, v: string | File | null) => setData(`type[${key}]` as never, v as never);

    const translation = (field: string, l: Lang): string => {
        const tr = data.type?.[`${field}_translations`] as Partial<Record<Lang, string>> | undefined;
        return tr?.[l] ?? (l === 'en' ? value(field) : '');
    };
    const setTranslation = (field: string, l: Lang, v: string) => {
        const current = (data.type?.[`${field}_translations`] as Partial<Record<Lang, string>> | undefined) ?? { en: '', km: '' };
        set(`${field}_translations`, { ...current, [l]: v } as never);
        if (l === 'en') set(field, v); // plain field mirrors English for older readers
    };

    // ---------- Custom social links (social_custom_{id} + social_custom_{id}_name) ----------
    const [custom, setCustom] = useState<CustomLinks>({});
    const [nextId, setNextId] = useState(1);
    useEffect(() => {
        const found: CustomLinks = {};
        let max = 0;
        Object.keys(data.type ?? {}).forEach((key) => {
            if (key.startsWith('social_custom_') && !key.endsWith('_name') && data.type?.[key]) {
                const id = key.replace('social_custom_', '');
                max = Math.max(max, Number(id) || 0);
                found[id] = { name: value(`social_custom_${id}_name`), url: value(key) };
            }
        });
        setCustom(found);
        setNextId(max + 1);
        // run once: afterwards local state is the source of truth
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const addCustom = () => {
        const id = String(nextId);
        setCustom((c) => ({ ...c, [id]: { name: '', url: '' } }));
        setNextId((n) => n + 1);
    };
    const updateCustom = (id: string, field: 'name' | 'url', v: string) => {
        setCustom((c) => ({ ...c, [id]: { ...c[id], [field]: v } }));
        set(field === 'name' ? `social_custom_${id}_name` : `social_custom_${id}`, v);
    };
    const removeCustom = (id: string) => {
        setCustom((c) => Object.fromEntries(Object.entries(c).filter(([k]) => k !== id)));
        const next = { ...(data.type ?? {}) };
        delete next[`social_custom_${id}`];
        delete next[`social_custom_${id}_name`];
        setData('type' as never, next as never);
    };

    const sectionErrors = (id: SectionId) => {
        const keys: Record<SectionId, string[]> = {
            general: ['name', 'descriptions', 'website_description', 'default_language'],
            branding: ['login_bg_image', 'system_logo', 'system_fav_icon'],
            banners: ['about_banner_image', 'contact_banner_image'],
            contact: ['contact_address', 'contact_phone', 'contact_email'],
            currency: ['exchange_rate'],
            social: ['social_'],
            stats: ['stats_'],
            login: ['google_', 'facebook_'],
        };
        return Object.keys(err).some((k) => keys[id].some((p) => k.includes(p)));
    };

    const active = SECTIONS.find((s) => s.id === section)!;
    const image = (key: string, label: string, hint: string, preview: string) => (
        <div className="space-y-1.5">
            <UploadImage
                id={key}
                label={label}
                value={data.type?.[key] as File | null | undefined}
                currentImage={(data as unknown as Record<string, string | null>)[`current_${key}`]}
                onChange={(file) => set(key, file)}
                error={err[key]}
                previewClassName={preview}
                accept="image/*"
            />
            <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
    );

    return (
        <form onSubmit={onSubmit} className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
            {/* ---------- Section menu ---------- */}
            <nav aria-label={t('st_settings_sections')} className="min-w-0 lg:sticky lg:top-4">
                <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                    {SECTIONS.map(({ id, labelKey, hintKey, icon: Icon }) => (
                        <li key={id} className="shrink-0">
                            <button
                                type="button"
                                onClick={() => setSection(id)}
                                aria-current={section === id ? 'page' : undefined}
                                className={cn(
                                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                                    section === id
                                        ? 'bg-card shadow-sm ring-1 ring-border'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                            >
                                <span
                                    className={cn(
                                        'flex size-8 shrink-0 items-center justify-center rounded-lg',
                                        section === id ? 'bg-brand text-ink' : 'bg-muted',
                                    )}
                                >
                                    <Icon className="size-4" />
                                </span>
                                <span className="min-w-0">
                                    <span className="flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
                                        {t(labelKey)}
                                        {sectionErrors(id) && <span className="size-1.5 rounded-full bg-destructive" />}
                                    </span>
                                    <span className="hidden truncate text-xs text-muted-foreground lg:block">{t(hintKey)}</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="min-w-0 space-y-4">
                <section className="rounded-2xl border border-border bg-card">
                    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                        <div>
                            <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
                                <active.icon className="size-4 text-brand-strong dark:text-brand" />
                                {t(active.labelKey)}
                            </h2>
                            <p className="text-sm text-muted-foreground">{t(active.hintKey)}</p>
                        </div>
                        {section === 'general' && <LangSwitch value={lang} onChange={setLang} />}
                    </header>

                    <div className="space-y-5 p-5">
                        {section === 'general' && (
                            <>
                                <Field
                                    label={t('st_business_name', { lang: lang === 'en' ? 'English' : 'ខ្មែរ' })}
                                    error={err.name}
                                    required={lang === 'en'}
                                >
                                    <Input
                                        value={translation('name', lang)}
                                        onChange={(e) => setTranslation('name', lang, e.target.value)}
                                        placeholder="Tire Shop Finder"
                                    />
                                </Field>
                                <Field label={t('st_short_description')} hint={t('st_short_description_hint')} error={err.descriptions}>
                                    <Textarea
                                        rows={3}
                                        value={translation('descriptions', lang)}
                                        onChange={(e) => setTranslation('descriptions', lang, e.target.value)}
                                    />
                                </Field>
                                <Field label={t('st_website_description')} hint={t('st_website_description_hint')} error={err.website_description}>
                                    <Textarea
                                        rows={5}
                                        value={translation('website_description', lang)}
                                        onChange={(e) => setTranslation('website_description', lang, e.target.value)}
                                    />
                                </Field>

                                <div className="space-y-2 border-t border-border pt-5">
                                    <p className="text-sm font-semibold">{t('st_default_language')}</p>
                                    <p className="text-xs text-muted-foreground">{t('st_default_language_hint')}</p>
                                    <div role="radiogroup" aria-label={t('st_default_language')} className="grid gap-3 sm:grid-cols-2">
                                        {(
                                            [
                                                { code: 'en', label: 'English', subKey: 'st_english_first' },
                                                { code: 'km', label: 'ខ្មែរ', subKey: 'st_khmer_first' },
                                            ] as const
                                        ).map((o) => {
                                            const selected = (value('default_language') || 'en') === o.code;
                                            return (
                                                <button
                                                    key={o.code}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={selected}
                                                    onClick={() => set('default_language', o.code)}
                                                    className={cn(
                                                        'flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors',
                                                        selected ? 'border-brand bg-brand/10 ring-1 ring-brand' : 'border-border hover:bg-muted',
                                                    )}
                                                >
                                                    <span>
                                                        <span className="block font-semibold">{o.label}</span>
                                                        <span className="block text-xs text-muted-foreground">{t(o.subKey)}</span>
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'flex size-5 items-center justify-center rounded-full border-2',
                                                            selected ? 'border-brand' : 'border-muted-foreground/40',
                                                        )}
                                                    >
                                                        {selected && <span className="size-2.5 rounded-full bg-brand" />}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <InputError message={err.default_language} />
                                </div>
                            </>
                        )}

                        {section === 'branding' && (
                            <div className="grid gap-6 md:grid-cols-3">
                                {image('system_logo', t('st_logo'), t('st_logo_hint'), 'h-32 w-full rounded-lg border object-contain bg-muted')}
                                {image('system_fav_icon', t('st_favicon'), t('st_favicon_hint'), 'size-20 rounded-lg border object-contain bg-muted')}
                                {image(
                                    'login_bg_image',
                                    t('st_login_background'),
                                    t('st_recommended_1920x1080'),
                                    'h-32 w-full rounded-lg border object-cover',
                                )}
                            </div>
                        )}

                        {section === 'banners' && (
                            <div className="grid gap-6 md:grid-cols-2">
                                {image(
                                    'about_banner_image',
                                    t('st_about_banner'),
                                    t('st_recommended_1920x600'),
                                    'h-36 w-full rounded-lg border object-cover',
                                )}
                                {image(
                                    'contact_banner_image',
                                    t('st_contact_banner'),
                                    t('st_recommended_1920x600'),
                                    'h-36 w-full rounded-lg border object-cover',
                                )}
                            </div>
                        )}

                        {section === 'contact' && (
                            <>
                                <Field label={t('st_address')} icon={MapPin} error={err.contact_address}>
                                    <Textarea
                                        rows={2}
                                        value={value('contact_address')}
                                        onChange={(e) => set('contact_address', e.target.value)}
                                        placeholder={t('st_address_placeholder')}
                                    />
                                </Field>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field label={t('st_phone')} icon={Phone} error={err.contact_phone}>
                                        <Input
                                            type="tel"
                                            value={value('contact_phone')}
                                            onChange={(e) => set('contact_phone', e.target.value)}
                                            placeholder="+855 12 345 678"
                                        />
                                    </Field>
                                    <Field label={t('st_email')} icon={Mail} hint={t('st_email_hint')} error={err.contact_email}>
                                        <Input
                                            type="email"
                                            value={value('contact_email')}
                                            onChange={(e) => set('contact_email', e.target.value)}
                                            placeholder="hello@example.com"
                                        />
                                    </Field>
                                </div>
                            </>
                        )}

                        {section === 'social' && (
                            <>
                                <div className="grid gap-5 sm:grid-cols-3">
                                    <Field label="Facebook" icon={Share2} error={err.social_facebook}>
                                        <Input
                                            type="url"
                                            value={value('social_facebook')}
                                            onChange={(e) => set('social_facebook', e.target.value)}
                                            placeholder="https://facebook.com/…"
                                        />
                                    </Field>
                                    <Field label="Telegram" icon={Send} error={err.social_telegram}>
                                        <Input
                                            type="url"
                                            value={value('social_telegram')}
                                            onChange={(e) => set('social_telegram', e.target.value)}
                                            placeholder="https://t.me/…"
                                        />
                                    </Field>
                                    <Field label="Messenger" icon={MessageCircle} error={err.social_messenger}>
                                        <Input
                                            type="url"
                                            value={value('social_messenger')}
                                            onChange={(e) => set('social_messenger', e.target.value)}
                                            placeholder="https://m.me/…"
                                        />
                                    </Field>
                                </div>

                                <div className="space-y-3 border-t border-border pt-5">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-sm font-semibold">{t('st_other_links')}</p>
                                            <p className="text-xs text-muted-foreground">TikTok, YouTube, Instagram…</p>
                                        </div>
                                        <Button type="button" variant="outline" size="sm" onClick={addCustom}>
                                            <Plus className="size-4" />
                                            {t('st_add_link')}
                                        </Button>
                                    </div>
                                    {Object.entries(custom).map(([id, link]) => (
                                        <div key={id} className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)_auto]">
                                            <Input
                                                value={link.name}
                                                onChange={(e) => updateCustom(id, 'name', e.target.value)}
                                                placeholder={t('st_platform')}
                                                aria-label={t('st_platform_name')}
                                            />
                                            <Input
                                                type="url"
                                                value={link.url}
                                                onChange={(e) => updateCustom(id, 'url', e.target.value)}
                                                placeholder="https://…"
                                                aria-label="URL"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeCustom(id)}
                                                aria-label={t('st_remove_link')}
                                                className="text-muted-foreground hover:text-destructive"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {section === 'currency' && (
                            <>
                                <Field label={t('st_exchange_rate')} hint={t('st_exchange_rate_hint')} error={err.exchange_rate_khr} required>
                                    <div className="flex h-10 items-stretch overflow-hidden rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring/50">
                                        <span className="flex shrink-0 items-center border-r border-input bg-muted/50 px-3 text-sm font-semibold text-muted-foreground">
                                            1 USD =
                                        </span>
                                        <input
                                            type="number"
                                            inputMode="numeric"
                                            min="1000"
                                            max="10000"
                                            step="1"
                                            value={value('exchange_rate_khr')}
                                            onChange={(e) => set('exchange_rate_khr', e.target.value)}
                                            placeholder={String(DEFAULT_KHR_RATE)}
                                            className="min-w-0 flex-1 bg-transparent px-3 text-sm tabular-nums outline-none"
                                        />
                                        <span className="flex shrink-0 items-center border-l border-input bg-muted/50 px-3 font-[Kantumruy_Pro,sans-serif] text-lg leading-none font-semibold text-muted-foreground">
                                            ៛
                                        </span>
                                    </div>
                                </Field>
                                <RatePreview rate={parseRate(value('exchange_rate_khr'))} />
                            </>
                        )}

                        {section === 'stats' && (
                            <>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field label={t('st_verified_tire_shops')} error={err.stats_tire_shops}>
                                        <Input
                                            type="number"
                                            min="0"
                                            value={value('stats_tire_shops')}
                                            onChange={(e) => set('stats_tire_shops', e.target.value)}
                                            placeholder="1000"
                                        />
                                    </Field>
                                    <Field label={t('st_happy_customers')} error={err.stats_happy_customers}>
                                        <Input
                                            type="number"
                                            min="0"
                                            value={value('stats_happy_customers')}
                                            onChange={(e) => set('stats_happy_customers', e.target.value)}
                                            placeholder="50000"
                                        />
                                    </Field>
                                    <Field label={t('st_provinces_covered')} error={err.stats_provinces_covered}>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="25"
                                            value={value('stats_provinces_covered')}
                                            onChange={(e) => set('stats_provinces_covered', e.target.value)}
                                            placeholder="25"
                                        />
                                    </Field>
                                    <Field label={t('st_average_rating')} hint="0 – 5" error={err.stats_average_rating}>
                                        <Input
                                            type="number"
                                            step="0.1"
                                            min="0"
                                            max="5"
                                            value={value('stats_average_rating')}
                                            onChange={(e) => set('stats_average_rating', e.target.value)}
                                            placeholder="4.8"
                                        />
                                    </Field>
                                </div>
                                <StatsPreview
                                    shops={value('stats_tire_shops')}
                                    customers={value('stats_happy_customers')}
                                    provinces={value('stats_provinces_covered')}
                                    rating={value('stats_average_rating')}
                                />
                            </>
                        )}

                        {section === 'login' && (
                            <div className="space-y-4">
                                {(['google', 'facebook'] as const).map((provider) => {
                                    const status = value(`${provider}_login_status`);
                                    const enabled = status === 'enabled' || status === '1';
                                    return (
                                        <div key={provider} className="rounded-xl border border-border">
                                            <div className="flex items-center justify-between gap-3 px-4 py-3">
                                                <div>
                                                    <p className="font-semibold capitalize">
                                                        {t('st_provider_sign_in', { provider: provider === 'google' ? 'Google' : 'Facebook' })}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {t('st_provider_sign_in_hint', { provider: provider === 'google' ? 'Google' : 'Facebook' })}
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={enabled}
                                                    onCheckedChange={(on) => set(`${provider}_login_status`, on ? 'enabled' : 'disabled')}
                                                />
                                            </div>
                                            {enabled && (
                                                <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2">
                                                    <Field label="Client ID" error={err[`${provider}_client_id`]}>
                                                        <Input
                                                            value={value(`${provider}_client_id`)}
                                                            onChange={(e) => set(`${provider}_client_id`, e.target.value)}
                                                            className="font-mono text-sm"
                                                        />
                                                    </Field>
                                                    <Field label={t('st_client_secret')} error={err[`${provider}_client_secret`]}>
                                                        <SecretInput
                                                            value={value(`${provider}_client_secret`)}
                                                            onChange={(v) => set(`${provider}_client_secret`, v)}
                                                        />
                                                    </Field>
                                                    <div className="sm:col-span-2">
                                                        <Field
                                                            label={t('st_redirect_uri')}
                                                            hint={t('st_redirect_uri_hint')}
                                                            error={err[`${provider}_redirect_uri`]}
                                                        >
                                                            <Input
                                                                value={value(`${provider}_redirect_uri`)}
                                                                onChange={(e) => set(`${provider}_redirect_uri`, e.target.value)}
                                                                placeholder={`${window.location.origin}/auth/${provider}/callback`}
                                                                className="font-mono text-sm"
                                                            />
                                                        </Field>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>

                {/* ---------- Save bar ---------- */}
                <div className="sticky bottom-3 z-10 flex items-center justify-end gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur sm:justify-between">
                    <p className="hidden text-sm text-muted-foreground sm:block">{t('st_changes_apply_site')}</p>
                    <Button type="submit" disabled={processing} className="min-w-36">
                        {processing && <Loader2 className="size-4 animate-spin" />}
                        {processing ? t('st_saving') : (submitText ?? t('st_save_settings'))}
                    </Button>
                </div>
            </div>
        </form>
    );
}

/* ------------------------------------------------------------------ */

function Field({
    label,
    hint,
    error,
    required,
    icon: Icon,
    children,
}: {
    label: string;
    hint?: string;
    error?: string;
    required?: boolean;
    icon?: LucideIcon;
    children: ReactNode;
}) {
    // Wrapping <label> links the text to the input inside it (click + screen readers).
    return (
        <div className="space-y-1.5">
            <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                    {Icon && <Icon className="size-3.5 text-muted-foreground" />}
                    {label}
                    {required && <span className="text-destructive">*</span>}
                </span>
                {children}
            </label>
            {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}

function LangSwitch({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
    return (
        <div role="tablist" className="inline-flex rounded-lg bg-muted p-1 text-sm font-semibold">
            {(['en', 'km'] as const).map((l) => (
                <button
                    key={l}
                    type="button"
                    role="tab"
                    aria-selected={value === l}
                    onClick={() => onChange(l)}
                    className={cn(
                        'rounded-md px-3 py-1.5 transition-colors',
                        value === l ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {l === 'en' ? 'English' : 'ខ្មែរ'}
                </button>
            ))}
        </div>
    );
}

function SecretInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const { t } = useTranslation();
    const [shown, setShown] = useState(false);
    return (
        <div className="relative">
            <Input
                type={shown ? 'text' : 'password'}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="pr-10 font-mono text-sm"
                autoComplete="off"
            />
            <button
                type="button"
                onClick={() => setShown((s) => !s)}
                aria-label={shown ? t('st_hide_secret') : t('st_show_secret')}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
            >
                {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
        </div>
    );
}

function StatsPreview({ shops, customers, provinces, rating }: { shops: string; customers: string; provinces: string; rating: string }) {
    const { t } = useTranslation();
    const items = [
        { value: shops ? `${Number(shops).toLocaleString()}+` : '1000+', label: t('st_verified_tire_shops') },
        { value: customers ? `${Math.round(Number(customers) / 1000)}K+` : '50K+', label: t('st_happy_customers') },
        { value: provinces || '25', label: t('st_provinces_covered') },
        { value: rating ? `${Number(rating).toFixed(1)}★` : '4.8★', label: t('st_average_rating') },
    ];
    return (
        <div className="rounded-xl bg-ink p-4 text-white">
            <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-brand uppercase">{t('st_homepage_preview')}</p>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {items.map((i) => (
                    <div key={i.label} className="rounded-lg bg-white/5 p-3 text-center">
                        <p className="font-display text-3xl leading-none font-bold">{i.value}</p>
                        <p className="mt-1 text-xs text-white/60">{i.label}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

/** Live examples of how prices convert on shop pages. */
function RatePreview({ rate }: { rate: number }) {
    const { t } = useTranslation();
    const rows: [number, 'USD' | 'KHR'][] = [
        [1, 'USD'],
        [4.5, 'USD'],
        [50, 'USD'],
        [100000, 'KHR'],
    ];
    return (
        <div className="rounded-xl border border-border bg-muted/30 p-4">
            <p className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t('st_rate_preview')}</p>
            <div className="grid gap-2 sm:grid-cols-2">
                {rows.map(([amount, cur]) => (
                    <div
                        key={`${amount}${cur}`}
                        className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-sm tabular-nums"
                    >
                        <span className="font-semibold">{formatPrice(amount, cur)}</span>
                        <span className="text-muted-foreground">
                            ≈ {cur === 'USD' ? formatPrice(Math.round((amount * rate) / 100) * 100, 'KHR') : formatPrice(amount / rate, 'USD')}
                        </span>
                    </div>
                ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{t('st_rate_note')}</p>
        </div>
    );
}
