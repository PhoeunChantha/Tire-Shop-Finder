import { SEOHead } from '@/components/seo-head';
import { PageHero } from '@/components/site/page-hero';
import { Reveal } from '@/components/site/reveal';
import useBusinessSettings from '@/hooks/use-business-settings';
import WebsiteLayout from '@/layouts/website-layout';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { CheckCircle2, ChevronDown, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ContactProps {
    contactBanner: string | null;
}

const SUBJECTS = [
    { value: 'general', label: 'general_question' },
    { value: 'list-business', label: 'list_my_tire_shop' },
    { value: 'technical', label: 'technical_support' },
    { value: 'partnership', label: 'partnership_inquiry' },
    { value: 'feedback', label: 'feedback' },
] as const;

const FAQ = ['faq_find_shops', 'faq_list_shop', 'faq_free', 'faq_coverage'] as const;

export default function Contact({ contactBanner }: ContactProps) {
    const { t } = useTranslation();
    const { businessData } = useBusinessSettings();
    const [sent, setSent] = useState(false);

    const form = useForm({ name: '', email: '', subject: '', message: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/contact', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setSent(true);
            },
        });
    };

    const channels = [
        businessData.contactPhone && { icon: Phone, label: t('call_us'), value: businessData.contactPhone, href: `tel:${businessData.contactPhone}` },
        businessData.contactEmail && {
            icon: Mail,
            label: t('email_us'),
            value: businessData.contactEmail,
            href: `mailto:${businessData.contactEmail}`,
        },
        businessData.contactAddress && { icon: MapPin, label: t('visit_us'), value: businessData.contactAddress },
    ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href?: string }[];

    return (
        <WebsiteLayout>
            <SEOHead title={t('contact_us')} description={t('contact_description')} type="website" />

            <PageHero eyebrow={t('contact_us')} title={t('get_in_touch')} description={t('contact_description')} image={contactBanner} />

            <div className="site-container grid gap-10 py-16 md:py-20 lg:grid-cols-[1fr_1.4fr]">
                {/* Channels + FAQ */}
                <div className="space-y-10">
                    {channels.length > 0 && (
                        <ul className="space-y-3">
                            {channels.map(({ icon: Icon, label, value, href }, i) => {
                                const body = (
                                    <>
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink text-brand">
                                            <Icon aria-hidden className="size-5" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-xs font-semibold tracking-wider text-ink-muted uppercase">{label}</span>
                                            <span className="block font-semibold break-words text-ink">{value}</span>
                                        </span>
                                    </>
                                );
                                const cls = 'flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-colors';
                                return (
                                    <li key={label}>
                                        <Reveal index={i}>
                                            {href ? (
                                                <a href={href} className={cn(cls, 'hover:border-ink/30')}>
                                                    {body}
                                                </a>
                                            ) : (
                                                <div className={cls}>{body}</div>
                                            )}
                                        </Reveal>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div>
                        <h2 className="mb-4 text-2xl font-bold text-ink uppercase">{t('frequently_asked_questions')}</h2>
                        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
                            {FAQ.map((key) => (
                                <details key={key} className="group">
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink hover:bg-paper">
                                        {t(key)}
                                        <ChevronDown
                                            aria-hidden
                                            className="size-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180"
                                        />
                                    </summary>
                                    <p className="px-5 pb-4 leading-relaxed text-ink-soft">{t(`${key}_answer`)}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Form */}
                <Reveal className="rounded-3xl border border-line bg-white p-6 shadow-card md:p-10">
                    <h2 className="text-3xl font-bold text-ink uppercase">{t('send_us_message')}</h2>
                    <p className="mt-2 text-ink-soft">{t('fill_form_get_back')}</p>

                    {sent && (
                        <div role="status" className="mt-6 flex items-start gap-3 rounded-xl bg-go/10 p-4 text-sm text-ink">
                            <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-go" />
                            {t('success_message_sent')}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-8 grid gap-5" noValidate>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label={t('full_name')} error={form.errors.name}>
                                <input
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    autoComplete="name"
                                    required
                                    maxLength={120}
                                    placeholder={t('your_full_name')}
                                    className={inputCls(!!form.errors.name)}
                                />
                            </Field>
                            <Field label={t('email_address')} error={form.errors.email}>
                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    autoComplete="email"
                                    required
                                    maxLength={190}
                                    placeholder={t('your_email_placeholder')}
                                    className={inputCls(!!form.errors.email)}
                                />
                            </Field>
                        </div>

                        <Field label={t('subject')} error={form.errors.subject}>
                            <select
                                value={form.data.subject}
                                onChange={(e) => form.setData('subject', e.target.value)}
                                required
                                className={inputCls(!!form.errors.subject)}
                            >
                                <option value="">{t('choose_subject')}</option>
                                {SUBJECTS.map((s) => (
                                    <option key={s.value} value={s.value}>
                                        {t(s.label)}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label={t('message')} error={form.errors.message}>
                            <textarea
                                value={form.data.message}
                                onChange={(e) => form.setData('message', e.target.value)}
                                required
                                rows={6}
                                maxLength={3000}
                                placeholder={t('tell_us_how_help')}
                                className={cn(inputCls(!!form.errors.message), 'h-auto py-3')}
                            />
                        </Field>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-semibold text-ink transition-colors hover:bg-brand-strong disabled:opacity-60 sm:w-fit"
                        >
                            {form.processing ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Send aria-hidden className="size-4" />}
                            {form.processing ? t('sending_message') : t('send_message')}
                        </button>
                    </form>
                </Reveal>
            </div>
        </WebsiteLayout>
    );
}

function inputCls(invalid: boolean) {
    return cn(
        'h-12 w-full rounded-xl border bg-paper px-4 text-base text-ink transition-colors outline-none placeholder:text-ink-muted focus:bg-white focus:ring-2',
        invalid ? 'border-destructive focus:ring-destructive/30' : 'border-line focus:border-brand-strong focus:ring-brand/40',
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
            {children}
            {error && (
                <span role="alert" className="mt-1.5 block text-sm text-destructive">
                    {error}
                </span>
            )}
        </label>
    );
}
