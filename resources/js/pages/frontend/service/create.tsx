import { emptyService, LangToggle, ServiceCard, type Lang, type ServiceDraft } from '@/components/business/service-card';
import { PageHero } from '@/components/site/page-hero';
import { Button } from '@/components/ui/button';
import WebsiteLayout from '@/layouts/website-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Loader2, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
    business: { id: number; slug: string; name: string };
}

export default function ServiceCreate({ business }: Props) {
    const { t } = useTranslation();
    const [lang, setLang] = useState<Lang>('en');
    const { data, setData, post, processing, errors, transform } = useForm<{ services: ServiceDraft[] }>({ services: [emptyService()] });
    const err = errors as Record<string, string | undefined>;

    const update = (i: number, next: ServiceDraft) =>
        setData(
            'services',
            data.services.map((s, j) => (j === i ? next : s)),
        );

    const submit = (e: FormEvent) => {
        e.preventDefault();
        // Blank extra cards are ignored rather than failing validation.
        transform((d) => ({ services: d.services.filter((s, i) => i === 0 || s.name_translations.en.trim() || s.price !== '') }));
        post(`/businesses/${business.slug}/services`);
    };

    return (
        <WebsiteLayout>
            <Head title={`${t('sv_add_title')} · ${business.name}`} />
            <PageHero compact title={t('sv_add_title')} />

            <form onSubmit={submit} className="site-container max-w-3xl space-y-4 py-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-ink-soft">{t('sv_add_intro', { shop: business.name })}</p>
                    <LangToggle value={lang} onChange={setLang} />
                </div>

                {data.services.map((s, i) => (
                    <ServiceCard
                        key={i}
                        index={i}
                        value={s}
                        lang={lang}
                        errors={err}
                        errorPrefix={`services.${i}.`}
                        onChange={(next) => update(i, next)}
                        onRemove={
                            data.services.length > 1
                                ? () =>
                                      setData(
                                          'services',
                                          data.services.filter((_, j) => j !== i),
                                      )
                                : undefined
                        }
                    />
                ))}

                <button
                    type="button"
                    onClick={() => setData('services', [...data.services, emptyService()])}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line py-4 text-sm font-semibold text-ink-soft transition-colors hover:border-brand hover:text-ink"
                >
                    <Plus className="size-4" />
                    {t('sv_add_another')}
                </button>

                <div className="sticky bottom-18 z-10 lg:bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
                    <Link href="/user-dashboard" className="text-sm font-semibold text-ink-soft hover:text-ink">
                        {t('sv_skip')}
                    </Link>
                    <Button type="submit" disabled={processing} className="min-w-36 bg-brand text-ink hover:bg-brand-strong">
                        {processing && <Loader2 className="size-4 animate-spin" />}
                        {t('sv_save_n', { count: data.services.length })}
                    </Button>
                </div>
            </form>
        </WebsiteLayout>
    );
}
