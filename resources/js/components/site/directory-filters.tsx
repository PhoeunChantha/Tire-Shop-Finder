import { SearchableSelect } from '@/components/ui/searchable-select';
import type { Coords } from '@/hooks/use-geolocation';
import type { useLocationCascade } from '@/hooks/use-location-cascade';
import { parseGoogleMapsUrl } from '@/lib/maps-utils';
import { cn } from '@/lib/utils';
import type { Option } from '@/types/site';
import { Link2, Loader2, LocateFixed, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface DirectoryFiltersProps {
    provinces: Option[];
    cascade: ReturnType<typeof useLocationCascade>;
    service: string;
    onServiceChange: (value: string) => void;
    coords: Coords | null;
    locating: boolean;
    onNearMe: () => void;
    onUseCoords: (coords: Coords) => void;
    onApply: () => void;
    onClear: () => void;
    hasActive: boolean;
}

export function DirectoryFilters({
    provinces,
    cascade,
    service,
    onServiceChange,
    coords,
    locating,
    onNearMe,
    onUseCoords,
    onApply,
    onClear,
    hasActive,
}: DirectoryFiltersProps) {
    const { t } = useTranslation();
    const { value, set, districts, communes, villages } = cascade;

    const toOptions = (rows: Option[], allLabel: string) => [
        { value: '', label: allLabel },
        ...rows.map((r) => ({ value: String(r.id), label: r.name })),
    ];

    return (
        <div className="space-y-6">
            {/* Near me */}
            <div className={cn('rounded-xl border p-4', coords ? 'border-go/30 bg-go/5' : 'border-line bg-paper')}>
                <button
                    type="button"
                    onClick={onNearMe}
                    disabled={locating}
                    className={cn(
                        'inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60',
                        coords ? 'bg-go text-white hover:bg-go/90' : 'bg-ink text-white hover:bg-ink/90',
                    )}
                >
                    {locating ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <LocateFixed aria-hidden className="size-4" />}
                    {locating ? t('locating') : coords ? t('location_active') : t('use_my_location')}
                </button>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">{coords ? t('sorted_by_distance') : t('near_me_hint')}</p>
                <MapsLinkInput onCoords={onUseCoords} />
            </div>

            {/* Area */}
            <fieldset className="space-y-3" disabled={!!coords}>
                <legend className="mb-1 text-sm font-semibold text-ink">{t('area')}</legend>
                {coords && <p className="text-xs text-ink-muted">{t('area_disabled_near_me')}</p>}
                <SearchableSelect
                    options={toOptions(provinces, t('all_provinces'))}
                    value={value.province_id}
                    onValueChange={(v) => set('province_id', v)}
                    placeholder={t('select_province')}
                    disabled={!!coords}
                />
                <SearchableSelect
                    options={toOptions(districts.options, t('all_districts'))}
                    value={value.district_id}
                    onValueChange={(v) => set('district_id', v)}
                    placeholder={t('select_district')}
                    loading={districts.loading}
                    disabled={!!coords || !value.province_id}
                />
                <SearchableSelect
                    options={toOptions(communes.options, t('all_communes'))}
                    value={value.commune_id}
                    onValueChange={(v) => set('commune_id', v)}
                    placeholder={t('select_commune')}
                    loading={communes.loading}
                    disabled={!!coords || !value.district_id}
                />
                <SearchableSelect
                    options={toOptions(villages.options, t('all_villages'))}
                    value={value.village_id}
                    onValueChange={(v) => set('village_id', v)}
                    placeholder={t('select_village')}
                    loading={villages.loading}
                    disabled={!!coords || !value.commune_id}
                />
            </fieldset>

            {/* Service */}
            <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">{t('service_type')}</span>
                <input
                    value={service}
                    onChange={(e) => onServiceChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onApply()}
                    placeholder={t('service_placeholder')}
                    className="h-10 w-full rounded-md border border-line bg-white px-3 text-sm outline-none placeholder:text-ink-muted focus:border-brand-strong focus:ring-2 focus:ring-brand/40"
                />
            </label>

            <div className="grid gap-2">
                <button
                    type="button"
                    onClick={onApply}
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-brand font-semibold text-ink transition-colors hover:bg-brand-strong"
                >
                    {t('apply_filters')}
                </button>
                {hasActive && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-ink-soft hover:bg-paper-deep hover:text-ink"
                    >
                        <X aria-hidden className="size-4" />
                        {t('clear_all_filters')}
                    </button>
                )}
            </div>
        </div>
    );
}

/** Optional: paste a Google Maps link to search near that point. */
function MapsLinkInput({ onCoords }: { onCoords: (c: Coords) => void }) {
    const { t } = useTranslation();
    const [url, setUrl] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (!url.trim()) return;
        setBusy(true);
        setError('');
        try {
            const c = await parseGoogleMapsUrl(url.trim());
            if (!c) throw new Error();
            setUrl('');
            onCoords({ lat: c.lat, lng: c.lng });
        } catch {
            setError(t('maps_link_invalid'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <details className="group mt-3">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-ink-soft hover:text-ink">
                <Link2 aria-hidden className="size-3.5" />
                {t('share_google_maps_location')}
            </summary>
            <form onSubmit={submit} className="mt-2 flex gap-2">
                <input
                    type="url"
                    value={url}
                    onChange={(e) => {
                        setUrl(e.target.value);
                        setError('');
                    }}
                    placeholder={t('google_maps_placeholder')}
                    aria-invalid={!!error}
                    className="h-9 min-w-0 flex-1 rounded-md border border-line bg-white px-2.5 text-xs outline-none focus:border-brand-strong"
                />
                <button
                    type="submit"
                    disabled={busy || !url.trim()}
                    className="h-9 shrink-0 rounded-md border border-line bg-white px-3 text-xs font-semibold text-ink disabled:opacity-50"
                >
                    {busy ? <Loader2 aria-hidden className="size-3.5 animate-spin" /> : t('go')}
                </button>
            </form>
            {error && (
                <p role="alert" className="mt-1.5 text-xs text-destructive">
                    {error}
                </p>
            )}
        </details>
    );
}
