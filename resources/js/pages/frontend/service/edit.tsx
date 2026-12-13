import { LangToggle, ServiceCard, type Lang, type ServiceDraft } from '@/components/business/service-card';
import { PageHero } from '@/components/site/page-hero';
import { Button } from '@/components/ui/button';
import WebsiteLayout from '@/layouts/website-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
    business: { id: number; slug: string; name: string };
    service: {
        id: number;
        name: string;
        price: string | number | null;
        currency?: string | null;
        descriptions: string | null;
        name_translations?: Partial<Record<Lang, string>>;
        descriptions_translations?: Partial<Record<Lang, string>>;
        status: boolean;
    };
}

export default function ServiceEdit({ business, service }: Props) {
    const { t } = useTranslation();
    const [lang, setLang] = useState<Lang>('en');
    const { data, setData, put, processing, errors } = useForm<ServiceDraft>({
        name: service.name_translations?.en ?? service.name ?? '',
        price: service.price === null ? '' : service.currency === 'KHR' ? String(Math.round(Number(service.price))) : String(service.price),
        currency: service.currency === 'KHR' ? 'KHR' : 'USD',
        descriptions: service.descriptions_translations?.en ?? service.descriptions ?? '',
        name_translations: { en: service.name_translations?.en ?? service.name ?? '', km: service.name_translations?.km ?? '' },
        descriptions_translations: {
            en: service.descriptions_translations?.en ?? service.descriptions ?? '',
            km: service.descriptions_translations?.km ?? '',
        },
        status: service.status ?? true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        put(`/businesses/${business.slug}/services/${service.id}`);
    };

    return (
        <WebsiteLayout>
            <Head title={`${t('sv_edit_title')} · ${business.name}`} />
            <PageHero compact title={t('sv_edit_title')} />

            <form onSubmit={submit} className="site-container max-w-3xl space-y-4 py-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link href="/user-dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
                        <ArrowLeft className="size-4" />
                        {business.name}
                    </Link>
                    <LangToggle value={lang} onChange={setLang} />
                </div>

                <ServiceCard value={data} lang={lang} errors={errors as Record<string, string | undefined>} onChange={(next) => setData(next)} />

                <div className="sticky bottom-18 z-10 lg:bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
                    <Link href="/user-dashboard" className="text-sm font-semibold text-ink-soft hover:text-ink">
                        {t('sv_cancel')}
                    </Link>
                    <Button type="submit" disabled={processing} className="min-w-36 bg-brand text-ink hover:bg-brand-strong">
                        {processing && <Loader2 className="size-4 animate-spin" />}
                        {t('sv_save')}
                    </Button>
                </div>
            </form>
        </WebsiteLayout>
    );
}
