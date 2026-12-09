import { AdminPage } from '@/components/admin/admin-page';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import UploadImage from '@/components/ui/upload-image';
import AppLayout from '@/layouts/app-layout';
import { getImageUrl } from '@/lib/imageHelper';
import { cn } from '@/lib/utils';
import { Head, useForm } from '@inertiajs/react';
import { BarChart3, Bot, Globe, ImageIcon, Loader2, RotateCcw, Search, Trash2, type LucideIcon } from 'lucide-react';
import { useEffect, useMemo, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type SeoKey =
    | 'meta_title'
    | 'meta_description'
    | 'meta_keywords'
    | 'google_analytics_id'
    | 'facebook_pixel_id'
    | 'google_site_verification'
    | 'robots_txt';

interface Props {
    settings: Record<SeoKey, string>;
    seoImage: string | null;
    siteName: string;
    defaultRobots: string;
}

type SeoForm = {
    type: Record<SeoKey, string>;
    seo_image: File | null;
    remove_seo_image: boolean;
};

const TITLE_MAX = 60;
const DESC_MAX = 160;

export default function SeoIndex({ settings, seoImage, siteName, defaultRobots }: Props) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, recentlySuccessful } = useForm<SeoForm>({
        type: settings,
        seo_image: null,
        remove_seo_image: false,
    });
    const err = errors as Record<string, string | undefined>;
    const set = (key: SeoKey, value: string) => setData('type', { ...data.type, [key]: value });

    const currentImage = seoImage && !data.remove_seo_image ? getImageUrl(seoImage, 'seo') : null;
    const fileUrl = useMemo(() => (data.seo_image ? URL.createObjectURL(data.seo_image) : null), [data.seo_image]);
    useEffect(() => () => void (fileUrl && URL.revokeObjectURL(fileUrl)), [fileUrl]);
    const previewImage = fileUrl ?? currentImage;
    const title = data.type.meta_title || siteName;
    const description = data.type.meta_description || t('st_seo_default_description');
    const host = typeof window !== 'undefined' ? window.location.host : 'example.com';

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('seo.store'), { forceFormData: true, preserveScroll: true, onSuccess: () => setData('seo_image', null) });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'SEO', href: '/admin/seo' }]}>
            <Head title={t('st_seo_settings_head')} />
            <AdminPage eyebrow={t('st_settings')} title="SEO" description={t('st_seo_desc')}>
                <form onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                    <div className="min-w-0 space-y-6">
                        <Panel icon={Search} title={t('st_search_appearance')} hint={t('st_search_appearance_hint')}>
                            <Field label={t('st_site_title')} error={err['type.meta_title']} counter={[data.type.meta_title.length, TITLE_MAX]}>
                                <Input value={data.type.meta_title} onChange={(e) => set('meta_title', e.target.value)} placeholder={siteName} />
                            </Field>
                            <Field
                                label={t('st_meta_description')}
                                error={err['type.meta_description']}
                                counter={[data.type.meta_description.length, DESC_MAX]}
                            >
                                <Textarea
                                    rows={3}
                                    value={data.type.meta_description}
                                    onChange={(e) => set('meta_description', e.target.value)}
                                    placeholder={t('st_meta_description_placeholder')}
                                />
                            </Field>
                            <Field label={t('st_keywords')} hint={t('st_keywords_hint')} error={err['type.meta_keywords']}>
                                <Input
                                    value={data.type.meta_keywords}
                                    onChange={(e) => set('meta_keywords', e.target.value)}
                                    placeholder={t('st_keywords_placeholder')}
                                />
                            </Field>
                        </Panel>

                        <Panel icon={ImageIcon} title={t('st_share_image')} hint={t('st_share_image_hint')}>
                            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                                <UploadImage
                                    id="seo_image"
                                    label={t('st_image')}
                                    value={data.seo_image}
                                    currentImage={currentImage}
                                    onChange={(file) => setData((d) => ({ ...d, seo_image: file, remove_seo_image: false }))}
                                    error={err.seo_image}
                                    previewClassName="aspect-[1200/630] w-full rounded-lg border object-cover"
                                    accept="image/png,image/jpeg,image/webp"
                                />
                                {currentImage && !data.seo_image && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setData('remove_seo_image', true)}
                                        className="text-destructive"
                                    >
                                        <Trash2 className="size-4" />
                                        {t('st_remove')}
                                    </Button>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">{t('st_share_image_size')}</p>
                        </Panel>

                        <Panel icon={BarChart3} title={t('st_tracking_verification')} hint={t('st_tracking_hint')}>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="Google Analytics ID" error={err['type.google_analytics_id']}>
                                    <Input
                                        value={data.type.google_analytics_id}
                                        onChange={(e) => set('google_analytics_id', e.target.value.trim())}
                                        placeholder="G-XXXXXXXXXX"
                                        className="font-mono"
                                    />
                                </Field>
                                <Field label="Facebook Pixel ID" error={err['type.facebook_pixel_id']}>
                                    <Input
                                        value={data.type.facebook_pixel_id}
                                        onChange={(e) => set('facebook_pixel_id', e.target.value.trim())}
                                        placeholder="123456789012345"
                                        inputMode="numeric"
                                        className="font-mono"
                                    />
                                </Field>
                            </div>
                            <Field
                                label={t('st_search_console_verification')}
                                hint={t('st_search_console_hint')}
                                error={err['type.google_site_verification']}
                            >
                                <Input
                                    value={data.type.google_site_verification}
                                    onChange={(e) => set('google_site_verification', e.target.value.trim())}
                                    placeholder="abc123…"
                                    className="font-mono"
                                />
                            </Field>
                        </Panel>

                        <Panel
                            icon={Bot}
                            title="robots.txt"
                            hint={t('st_robots_hint')}
                            action={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => set('robots_txt', '')}
                                    disabled={!data.type.robots_txt}
                                >
                                    <RotateCcw className="size-4" />
                                    {t('st_use_default')}
                                </Button>
                            }
                        >
                            <Field label={t('st_rules')} error={err['type.robots_txt']}>
                                <Textarea
                                    rows={7}
                                    value={data.type.robots_txt}
                                    onChange={(e) => set('robots_txt', e.target.value)}
                                    placeholder={defaultRobots}
                                    className="font-mono text-sm"
                                />
                            </Field>
                            <a
                                href="/robots.txt"
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-semibold text-brand-strong hover:underline dark:text-brand"
                            >
                                {t('st_open_live_robots')}
                            </a>
                        </Panel>
                    </div>

                    {/* ---------- Live previews ---------- */}
                    <aside className="min-w-0 space-y-6 xl:sticky xl:top-4">
                        <Panel icon={Globe} title={t('st_google_preview')}>
                            <div className="rounded-xl border border-border bg-white p-4 text-left dark:bg-zinc-950">
                                <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">{host}</p>
                                <p className="mt-1 line-clamp-1 text-lg leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">{title}</p>
                                <p className="mt-1 line-clamp-2 text-sm text-zinc-700 dark:text-zinc-300">{description}</p>
                            </div>
                        </Panel>
                        <Panel icon={ImageIcon} title={t('st_share_preview')}>
                            <div className="overflow-hidden rounded-xl border border-border">
                                <div className="flex aspect-[1200/630] items-center justify-center bg-muted">
                                    {previewImage ? (
                                        <img src={previewImage} alt="" className="size-full object-cover" />
                                    ) : (
                                        <ImageIcon className="size-8 text-muted-foreground" />
                                    )}
                                </div>
                                <div className="space-y-0.5 bg-muted/60 px-3 py-2.5">
                                    <p className="truncate text-[11px] text-muted-foreground uppercase">{host}</p>
                                    <p className="line-clamp-1 text-sm font-semibold">{title}</p>
                                    <p className="line-clamp-1 text-xs text-muted-foreground">{description}</p>
                                </div>
                            </div>
                        </Panel>
                    </aside>

                    {/* ---------- Save bar ---------- */}
                    <div className="sticky bottom-3 z-10 flex items-center justify-end gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur sm:justify-between xl:col-span-2">
                        <p className="hidden text-sm text-muted-foreground sm:block">
                            {recentlySuccessful ? t('st_saved_dot') : t('st_applies_every_page')}
                        </p>
                        <Button type="submit" disabled={processing} className="min-w-36">
                            {processing && <Loader2 className="size-4 animate-spin" />}
                            {processing ? t('st_saving') : t('st_save_seo')}
                        </Button>
                    </div>
                </form>
            </AdminPage>
        </AppLayout>
    );
}

function Panel({
    icon: Icon,
    title,
    hint,
    action,
    children,
}: {
    icon: LucideIcon;
    title: string;
    hint?: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-border bg-card">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide uppercase">
                        <Icon className="size-4 text-brand-strong dark:text-brand" />
                        {title}
                    </h2>
                    {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
                </div>
                {action}
            </header>
            <div className="space-y-5 p-5">{children}</div>
        </section>
    );
}

function Field({
    label,
    hint,
    error,
    counter,
    children,
}: {
    label: string;
    hint?: string;
    error?: string;
    counter?: [number, number];
    children: ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label className="block space-y-1.5">
                <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                    {label}
                    {counter && (
                        <span
                            className={cn('text-xs font-medium tabular-nums', counter[0] > counter[1] ? 'text-destructive' : 'text-muted-foreground')}
                        >
                            {counter[0]}/{counter[1]}
                        </span>
                    )}
                </span>
                {children}
            </label>
            {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}
