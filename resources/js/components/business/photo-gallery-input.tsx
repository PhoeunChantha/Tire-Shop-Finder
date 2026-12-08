import { PHOTO_LIMITS, PhotoError, preparePhoto } from '@/lib/compress-image';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Star, X } from 'lucide-react';
import { useEffect, useRef, useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';

export type PhotoItem = { key: string; kind: 'existing'; id: number; url: string } | { key: string; kind: 'new'; file: File; url: string };

interface PhotoGalleryInputProps {
    value: PhotoItem[];
    onChange: (items: PhotoItem[]) => void;
    /** Server-side errors for `images` / `images.N`. */
    errors?: string[];
}

let seq = 0;
const newKey = () => `n${Date.now()}-${seq++}`;

/** Multi-photo picker: drag & drop, reorder, pick cover (first), client-side resize + validation. */
export function PhotoGalleryInput({ value, onChange, errors = [] }: PhotoGalleryInputProps) {
    const { t } = useTranslation();
    const inputRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [problems, setProblems] = useState<string[]>([]);

    // Revoke object URLs for photos that leave the list.
    const urls = useRef(new Set<string>());
    useEffect(() => {
        const current = new Set(value.filter((p) => p.kind === 'new').map((p) => p.url));
        urls.current.forEach((u) => !current.has(u) && URL.revokeObjectURL(u));
        urls.current = current;
    }, [value]);
    useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

    const addFiles = async (files: File[]) => {
        if (!files.length) return;
        const room = PHOTO_LIMITS.maxPhotos - value.length;
        const found: string[] = [];
        if (files.length > room) found.push(t('bf_too_many', { max: PHOTO_LIMITS.maxPhotos }));

        setBusy(true);
        const added: PhotoItem[] = [];
        for (const file of files.slice(0, Math.max(room, 0))) {
            try {
                const ready = await preparePhoto(file);
                added.push({ key: newKey(), kind: 'new', file: ready, url: URL.createObjectURL(ready) });
            } catch (err) {
                const p = err instanceof PhotoError ? err.problem : ({ kind: 'not_image' } as const);
                if (p.kind === 'too_big') found.push(t('bf_too_big', { name: file.name, size: p.sizeMb.toFixed(1), mb: PHOTO_LIMITS.maxPickMb }));
                else if (p.kind === 'too_small') found.push(t('bf_too_small', { name: file.name, w: p.width, h: p.height }));
                else found.push(t('bf_not_image', { name: file.name }));
            }
        }
        setBusy(false);
        setProblems(found);
        if (added.length) onChange([...value, ...added]);
    };

    const move = (from: number, to: number) => {
        if (to < 0 || to >= value.length) return;
        const next = [...value];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        onChange(next);
    };

    const onDrop = (e: DragEvent) => {
        e.preventDefault();
        setDragging(false);
        void addFiles(Array.from(e.dataTransfer.files));
    };

    const newKb = value.reduce((sum, p) => sum + (p.kind === 'new' ? p.file.size : 0), 0) / 1024;
    const overTotal = newKb > PHOTO_LIMITS.maxTotalKb;
    const full = value.length >= PHOTO_LIMITS.maxPhotos;
    const messages = [...problems, ...errors];

    return (
        <div className="space-y-4">
            {value.length > 0 && (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {value.map((photo, i) => (
                        <li
                            key={photo.key}
                            className={cn(
                                'group relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted',
                                i === 0 ? 'border-brand ring-2 ring-brand/40' : 'border-border',
                            )}
                        >
                            <img src={photo.url} alt="" className="size-full object-cover" />

                            {i === 0 && (
                                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-ink uppercase">
                                    <Star aria-hidden className="size-3 fill-current" />
                                    {t('bf_cover')}
                                </span>
                            )}

                            <button
                                type="button"
                                onClick={() => onChange(value.filter((p) => p.key !== photo.key))}
                                aria-label={t('bf_remove')}
                                className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-ink/75 text-white transition-colors hover:bg-destructive"
                            >
                                <X className="size-4" />
                            </button>

                            {/* Always visible on touch, on hover elsewhere */}
                            <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1 opacity-100 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
                                <IconBtn label={t('bf_move_left')} onClick={() => move(i, i - 1)} disabled={i === 0}>
                                    <ChevronLeft className="size-4" />
                                </IconBtn>
                                {i !== 0 && (
                                    <button
                                        type="button"
                                        onClick={() => move(i, 0)}
                                        className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm hover:bg-white"
                                    >
                                        {t('bf_make_cover')}
                                    </button>
                                )}
                                <IconBtn label={t('bf_move_right')} onClick={() => move(i, i + 1)} disabled={i === value.length - 1}>
                                    <ChevronRight className="size-4" />
                                </IconBtn>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {!full && (
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => !busy && inputRef.current?.click()}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                    className={cn(
                        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors',
                        dragging ? 'border-brand bg-brand/10' : 'border-border hover:border-brand/60 hover:bg-muted/50',
                    )}
                >
                    <span className="flex size-11 items-center justify-center rounded-full bg-muted">
                        {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
                    </span>
                    <p className="font-semibold">{busy ? t('bf_preparing') : t('bf_drop_photos')}</p>
                    <p className="text-xs text-muted-foreground">{t('bf_photo_rules', { mb: PHOTO_LIMITS.maxPickMb })}</p>
                    <input
                        ref={inputRef}
                        type="file"
                        accept={PHOTO_LIMITS.types.join(',')}
                        multiple
                        hidden
                        onChange={(e) => {
                            void addFiles(Array.from(e.target.files ?? []));
                            e.target.value = '';
                        }}
                    />
                </div>
            )}

            {newKb > 0 && (
                <p className={cn('text-xs', overTotal ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
                    {t('bf_upload_total', { size: (newKb / 1024).toFixed(1), max: (PHOTO_LIMITS.maxTotalKb / 1024).toFixed(1) })}
                </p>
            )}

            {messages.length > 0 && (
                <ul className="space-y-1 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {messages.map((m, i) => (
                        <li key={i}>{m}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className="flex size-7 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm hover:bg-white disabled:invisible"
        >
            {children}
        </button>
    );
}
