import { PhotoGalleryInput, type PhotoItem } from '@/components/business/photo-gallery-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useGeolocation } from '@/hooks/use-geolocation';
import { useLocationCascade, type CascadeValue } from '@/hooks/use-location-cascade';
import { getImageUrl } from '@/lib/imageHelper';
import { parseGoogleMapsUrl } from '@/lib/maps-utils';
import { cn } from '@/lib/utils';
import { Link, useForm } from '@inertiajs/react';
import { AlertCircle, Clock, Crosshair, Globe, Images, Loader2, MapPin, Phone, Search, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentType, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type Lang = 'en' | 'km';
type Translations = Record<Lang, string>;

export interface BusinessFormValues {
    id?: number;
    slug?: string;
    name_translations?: Partial<Translations> | null;
    descriptions_translations?: Partial<Translations> | null;
    phone?: string | null;
    province_id?: number | string | null;
    district_id?: number | string | null;
    commune_id?: number | string | null;
    village_id?: number | string | null;
    latitude?: string | number | null;
    longitude?: string | number | null;
    opening_time?: string | null;
    closing_time?: string | null;
    status?: boolean;
    is_vierify?: boolean;
    created_by?: number | string | null;
    images?: { id: number; path: string }[];
}

interface BusinessFormProps {
    business?: BusinessFormValues;
    provinces: { id: number; name: string }[];
    /** Admin only: owner picker + publishing switches. */
    users?: { id: number; name: string; email: string }[];
    submitUrl: string;
    method: 'post' | 'put';
    cancelHref: string;
}

const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
const tr = (v?: Partial<Translations> | null): Translations => ({ en: v?.en ?? '', km: v?.km ?? '' });

/** One form for creating/editing a shop, used by the admin panel and the owner's account. */
export function BusinessForm({ business, provinces, users, submitUrl, method, cancelHref }: BusinessFormProps) {
    const { t } = useTranslation();
    const isAdmin = Boolean(users);
    const isEdit = method === 'put';
    const [lang, setLang] = useState<Lang>('en');

    const form = useForm({
        name_translations: tr(business?.name_translations),
        descriptions_translations: tr(business?.descriptions_translations),
        phone: str(business?.phone),
        latitude: str(business?.latitude),
        longitude: str(business?.longitude),
        opening_time: str(business?.opening_time),
        closing_time: str(business?.closing_time),
        created_by: str(business?.created_by),
        status: business?.status ?? true,
        is_vierify: business?.is_vierify ?? true,
    });
    const { data, setData, errors, processing } = form;
    const err = errors as Record<string, string | undefined>;

    const location = useLocationCascade({
        province_id: str(business?.province_id),
        district_id: str(business?.district_id),
        commune_id: str(business?.commune_id),
        village_id: str(business?.village_id),
    });

    const [photos, setPhotos] = useState<PhotoItem[]>(() =>
        (business?.images ?? []).map((img) => ({ key: `e${img.id}`, kind: 'existing', id: img.id, url: getImageUrl(img.path, 'businesses') })),
    );

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const files: File[] = [];
        const order = photos.map((p) => {
            if (p.kind === 'existing') return `e:${p.id}`;
            files.push(p.file);
            return `n:${files.length - 1}`;
        });

        form.transform(({ created_by, status, is_vierify, ...rest }) => ({
            ...rest,
            ...location.value,
            ...(isAdmin ? { created_by, status, is_vierify } : {}),
            images: files,
            image_order: order,
            has_image_order: 1,
            ...(method === 'put' ? { _method: 'put' } : {}),
        }));
        form.post(submitUrl, { forceFormData: true, preserveScroll: (page) => Object.keys(page.props.errors ?? {}).length > 0 });
    };

    const setTr = (field: 'name_translations' | 'descriptions_translations', value: string) => setData(field, { ...data[field], [lang]: value });

    const imageErrors = Object.entries(err)
        .filter(([k, v]) => k.startsWith('images') && v)
        .map(([, v]) => v as string);
    const hasErrors = Object.keys(err).length > 0;
    const langHasError = (l: Lang) => Boolean(err[`name_translations.${l}`] || err[`descriptions_translations.${l}`]);

    return (
        <form onSubmit={submit} noValidate className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-6">
                {hasErrors && (
                    <p className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                        <AlertCircle className="size-4 shrink-0" />
                        {t('bf_fix_errors')}
                    </p>
                )}

                {/* ---------- Shop details (only place with language tabs) ---------- */}
                <Section
                    icon={Globe}
                    title={t('bf_shop_details')}
                    hint={t('bf_shop_details_hint')}
                    aside={
                        <div role="tablist" className="inline-flex rounded-lg bg-muted p-1 text-sm font-semibold">
                            {(['en', 'km'] as const).map((l) => (
                                <button
                                    key={l}
                                    type="button"
                                    role="tab"
                                    aria-selected={lang === l}
                                    onClick={() => setLang(l)}
                                    className={cn(
                                        'relative rounded-md px-3 py-1.5 transition-colors',
                                        lang === l ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    {l === 'en' ? 'English' : 'ខ្មែរ'}
                                    {langHasError(l) && <span className="absolute top-1 right-1 size-1.5 rounded-full bg-destructive" />}
                                </button>
                            ))}
                        </div>
                    }
                >
                    <Field
                        label={`${t('bf_name')} (${lang === 'en' ? 'English' : 'ខ្មែរ'})`}
                        required={lang === 'en'}
                        error={err[`name_translations.${lang}`]}
                    >
                        <Input
                            value={data.name_translations[lang]}
                            onChange={(e) => setTr('name_translations', e.target.value)}
                            placeholder={t('bf_name_ph')}
                            maxLength={255}
                            aria-invalid={Boolean(err[`name_translations.${lang}`])}
                        />
                    </Field>
                    <Field label={`${t('bf_description')} (${lang === 'en' ? 'English' : 'ខ្មែរ'})`} error={err[`descriptions_translations.${lang}`]}>
                        <Textarea
                            value={data.descriptions_translations[lang]}
                            onChange={(e) => setTr('descriptions_translations', e.target.value)}
                            placeholder={t('bf_description_ph')}
                            rows={5}
                            maxLength={5000}
                        />
                    </Field>

                    <Field label={t('bf_phone')} required={!isAdmin} error={err.phone}>
                        <div className="relative">
                            <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                placeholder="012 345 678"
                                maxLength={30}
                                className="pl-9"
                                aria-invalid={Boolean(err.phone)}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">{t('bf_phone_hint')}</p>
                    </Field>

                    <SearchPreview
                        title={data.name_translations[lang] || data.name_translations.en}
                        description={data.descriptions_translations[lang] || data.descriptions_translations.en}
                        slug={business?.slug}
                    />
                </Section>

                {/* ---------- Photos ---------- */}
                <Section icon={Images} title={t('bf_photos')} hint={t('bf_photos_hint', { max: 10 })}>
                    <PhotoGalleryInput value={photos} onChange={setPhotos} errors={imageErrors} />
                </Section>

                {/* ---------- Location ---------- */}
                <Section icon={MapPin} title={t('bf_location')} hint={t('bf_location_hint')}>
                    <LocationFields
                        provinces={provinces}
                        cascade={location}
                        autoDetect={!isAdmin && !isEdit && !data.latitude && !location.value.province_id}
                        errors={err}
                        latitude={data.latitude}
                        longitude={data.longitude}
                        onCoords={(lat, lng) => {
                            setData((d) => ({ ...d, latitude: lat, longitude: lng }));
                        }}
                    />
                </Section>

                {/* ---------- Hours ---------- */}
                <Section icon={Clock} title={t('bf_hours')}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label={t('bf_opens')} error={err.opening_time}>
                            <Input type="time" value={data.opening_time} onChange={(e) => setData('opening_time', e.target.value)} />
                        </Field>
                        <Field label={t('bf_closes')} error={err.closing_time}>
                            <Input type="time" value={data.closing_time} onChange={(e) => setData('closing_time', e.target.value)} />
                        </Field>
                    </div>
                </Section>
            </div>

            {/* ---------- Sidebar ---------- */}
            <aside className="space-y-4 lg:sticky lg:top-4">
                {isAdmin && (
                    <Section icon={ShieldCheck} title={t('bf_publishing')}>
                        <Field label={t('bf_owner')} required={!isEdit} error={err.created_by}>
                            <SearchableSelect
                                options={(users ?? []).map((u) => ({ value: String(u.id), label: `${u.name} · ${u.email}` }))}
                                value={data.created_by}
                                onValueChange={(v) => setData('created_by', v)}
                                placeholder={t('bf_select_owner')}
                                searchPlaceholder={t('bf_search')}
                                emptyMessage={t('bf_none_found')}
                            />
                        </Field>
                        <ToggleRow label={t('bf_visible')} checked={data.status} onChange={(v) => setData('status', v)} />
                        <ToggleRow label={t('bf_verified')} checked={data.is_vierify} onChange={(v) => setData('is_vierify', v)} />
                    </Section>
                )}

                <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
                    <Button type="submit" className="h-11 w-full text-base" disabled={processing}>
                        {processing && <Loader2 className="size-4 animate-spin" />}
                        {processing ? t('bf_saving') : isEdit ? t('bf_save') : t('bf_create')}
                    </Button>
                    <Button type="button" variant="ghost" className="w-full" asChild>
                        <Link href={cancelHref}>{t('cancel')}</Link>
                    </Button>
                    {!isAdmin && !isEdit && <p className="pt-1 text-center text-xs text-muted-foreground">{t('bf_review_note')}</p>}
                </div>
            </aside>
        </form>
    );
}

/* ------------------------------------------------------------------ */

function Section({
    icon: Icon,
    title,
    hint,
    aside,
    children,
}: {
    icon: ComponentType<{ className?: string }>;
    title: string;
    hint?: string;
    aside?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-border bg-card">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div className="min-w-0">
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
                        <Icon className="size-4 text-brand-strong dark:text-brand" />
                        {title}
                    </h2>
                    {hint && <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>}
                </div>
                {aside}
            </header>
            <div className="space-y-5 p-5">{children}</div>
        </section>
    );
}

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
    return (
        <div className="space-y-1.5">
            <Label className="text-sm font-semibold">
                {label}
                {required && <span className="ml-0.5 text-destructive">*</span>}
            </Label>
            <div className={cn(error && '[&_button]:border-destructive [&_input]:border-destructive [&_textarea]:border-destructive')}>
                {children}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
            <span className="text-sm font-medium">{label}</span>
            <Switch checked={checked} onCheckedChange={onChange} />
        </label>
    );
}

function SearchPreview({ title, description, slug }: { title: string; description: string; slug?: string }) {
    const { t } = useTranslation();
    const text = description.replace(/\s+/g, ' ').trim();
    const snippet = text.length > 157 ? `${text.slice(0, 157)}…` : text;
    const host = typeof window !== 'undefined' ? window.location.host : '';

    return (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                <Search className="size-3.5" />
                {t('bf_search_preview')}
            </p>
            <p className="truncate text-xs text-muted-foreground">
                {host}/tire-shops/{slug ?? '…'}
            </p>
            <p className="truncate text-lg leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">{title || t('bf_name_ph')}</p>
            <p className="line-clamp-2 text-sm text-muted-foreground">{snippet || '—'}</p>
            <p className="mt-2 text-xs text-muted-foreground">{t('bf_search_preview_hint')}</p>
        </div>
    );
}

function LocationFields({
    provinces,
    cascade,
    errors,
    latitude,
    longitude,
    onCoords,
    autoDetect = false,
}: {
    autoDetect?: boolean;
    provinces: { id: number; name: string }[];
    cascade: ReturnType<typeof useLocationCascade>;
    errors: Record<string, string | undefined>;
    latitude: string;
    longitude: string;
    onCoords: (lat: string, lng: string) => void;
}) {
    const { t } = useTranslation();
    const { locate, locating } = useGeolocation();
    const [link, setLink] = useState('');
    const [linkBusy, setLinkBusy] = useState(false);
    const [problem, setProblem] = useState<string | null>(null);

    const toOptions = (rows: { id: number; name: string }[]) => rows.map((r) => ({ value: String(r.id), label: r.name }));
    const select = (
        field: keyof CascadeValue,
        options: { value: string; label: string }[],
        placeholder: string,
        loading = false,
        disabled = false,
    ) => (
        <SearchableSelect
            options={options}
            value={cascade.value[field]}
            onValueChange={(v) => cascade.set(field, v)}
            placeholder={placeholder}
            searchPlaceholder={t('bf_search')}
            emptyMessage={t('bf_none_found')}
            loading={loading}
            disabled={disabled}
        />
    );

    const [detected, setDetected] = useState<string | null>(null);
    const [detecting, setDetecting] = useState(false);

    /** Pin + Province/District/Commune/Village from a point. */
    const applyCoords = async (lat: number, lng: number) => {
        onCoords(lat.toFixed(6), lng.toFixed(6));
        setDetecting(true);
        setDetected(null);
        try {
            const res = await fetch(`/api/public/reverse-geocode?latitude=${lat}&longitude=${lng}`, { headers: { Accept: 'application/json' } });
            const place = res.ok ? ((await res.json()) as Record<string, number | string | null>) : null;
            if (place?.province_id) {
                const id = (k: string) => (place[k] ? String(place[k]) : '');
                cascade.fill({
                    province_id: id('province_id'),
                    district_id: id('district_id'),
                    commune_id: id('commune_id'),
                    village_id: id('village_id'),
                });
                setDetected(String(place.location_name ?? ''));
            } else {
                setProblem(t('bf_area_not_found'));
            }
        } catch {
            setProblem(t('bf_area_not_found'));
        } finally {
            setDetecting(false);
        }
    };

    const applyLink = async () => {
        if (!link.trim()) return;
        setLinkBusy(true);
        setProblem(null);
        const coords = await parseGoogleMapsUrl(link).catch(() => null);
        setLinkBusy(false);
        if (coords) await applyCoords(coords.lat, coords.lng);
        else setProblem(t('bf_link_failed'));
    };

    const applyMyLocation = async (silent = false) => {
        setProblem(null);
        try {
            // Shop pin needs the real device position; an IP guess can be the wrong province.
            const c = await locate({ precise: true });
            await applyCoords(c.lat, c.lng);
            if ((c.accuracy ?? 0) > 3000) setProblem(t('bf_location_rough', { km: Math.round((c.accuracy ?? 0) / 1000) }));
        } catch (code) {
            // Say why, so the owner knows what to fix (blocked site vs. computer can't locate itself).
            if (!silent) setProblem(t(code === 'denied' ? 'bf_location_denied' : 'bf_location_failed'));
        }
    };

    // New shop: try once on open (browser asks permission); a refusal stays quiet.
    const autoTried = useRef(false);
    useEffect(() => {
        if (autoDetect && !autoTried.current) {
            autoTried.current = true;
            void applyMyLocation(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoDetect]);

    return (
        <>
            {(detecting || locating) && (
                <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    {t('bf_detecting')}
                </p>
            )}
            {detected && !detecting && (
                <p className="flex items-start gap-2 rounded-lg border border-go/30 bg-go/10 px-3 py-2 text-sm">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-go" />
                    <span>{t('bf_detected', { place: detected })}</span>
                </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('province')} required error={errors.province_id}>
                    {select('province_id', toOptions(provinces), t('bf_select_province'))}
                </Field>
                <Field label={t('district')} required error={errors.district_id}>
                    {select(
                        'district_id',
                        toOptions(cascade.districts.options),
                        t('bf_select_district'),
                        cascade.districts.loading,
                        !cascade.value.province_id,
                    )}
                </Field>
                <Field label={t('commune')} error={errors.commune_id}>
                    {select(
                        'commune_id',
                        toOptions(cascade.communes.options),
                        t('bf_select_commune'),
                        cascade.communes.loading,
                        !cascade.value.district_id,
                    )}
                </Field>
                <Field label={t('village')} error={errors.village_id}>
                    {select(
                        'village_id',
                        toOptions(cascade.villages.options),
                        t('bf_select_village'),
                        cascade.villages.loading,
                        !cascade.value.commune_id,
                    )}
                </Field>
            </div>

            <div className="space-y-3 rounded-xl bg-muted/50 p-4">
                <p className="text-sm font-semibold">{t('bf_map_pin')}</p>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                        value={link}
                        onChange={(e) => setLink(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                void applyLink();
                            }
                        }}
                        placeholder={t('bf_maps_link')}
                        className="bg-card"
                    />
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={applyLink}
                            disabled={linkBusy || !link.trim()}
                            className="flex-1 sm:flex-none"
                        >
                            {linkBusy && <Loader2 className="size-4 animate-spin" />}
                            {t('bf_use_link')}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => void applyMyLocation()}
                            disabled={locating || detecting}
                            className="flex-1 sm:flex-none"
                        >
                            {locating ? <Loader2 className="size-4 animate-spin" /> : <Crosshair className="size-4" />}
                            {t('bf_use_my_location')}
                        </Button>
                    </div>
                </div>
                {problem && <p className="text-sm text-destructive">{problem}</p>}
                <div className="grid grid-cols-2 gap-3">
                    <Field label={t('bf_latitude')} error={errors.latitude}>
                        <Input inputMode="decimal" value={latitude} onChange={(e) => onCoords(e.target.value, longitude)} className="bg-card" />
                    </Field>
                    <Field label={t('bf_longitude')} error={errors.longitude}>
                        <Input inputMode="decimal" value={longitude} onChange={(e) => onCoords(latitude, e.target.value)} className="bg-card" />
                    </Field>
                </div>
            </div>
        </>
    );
}
