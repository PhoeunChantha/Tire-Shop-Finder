import { SEOHead } from '@/components/seo-head';
import { PageHero } from '@/components/site/page-hero';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { RoadLine, Tire } from '@/components/site/tire';
import WebsiteLayout from '@/layouts/website-layout';
import { Link } from '@inertiajs/react';
import { ArrowRight, BadgeCheck, Check, LocateFixed, Star, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface AboutProps {
    aboutBanner: string | null;
}

export default function About({ aboutBanner }: AboutProps) {
    const { t } = useTranslation();

    const story = [
        { label: t('the_problem'), text: t('picture_flat_tire') },
        { label: t('the_solution'), text: t('one_simple_platform') },
        { label: t('the_result'), text: t('no_more_panic_wandering') },
    ];

    const pillars = [
        { icon: LocateFixed, title: t('gps_powered_search'), text: t('instantly_locate_shops') },
        { icon: BadgeCheck, title: t('verified_partners'), text: t('every_shop_verified') },
        { icon: Star, title: t('trusted_reviews'), text: t('trusted_reviews_desc') },
    ];

    const ownerPerks = [t('list_your_tire_shop'), t('reach_more_customers'), t('get_verified_status')];

    return (
        <WebsiteLayout>
            <SEOHead title={t('about_us')} description={t('about_description')} type="website" />

            <PageHero eyebrow={t('about_us')} title={t('every_driver_deserves')} image={aboutBanner} />

            {/* Story */}
            <section className="site-container grid gap-10 py-16 md:py-24 lg:grid-cols-[1fr_1.3fr]">
                <SectionHeading title={t('born_from_real_frustration')} className="mb-0 self-start lg:sticky lg:top-24" />
                <ol className="space-y-10">
                    {story.map((item, i) => (
                        <li key={item.label}>
                            <Reveal effect="draw">
                                <RoadLine className="mb-6" />
                            </Reveal>
                            <Reveal index={i}>
                                <h3 className="text-3xl font-bold text-ink uppercase">{item.label.replace(/:$/, '')}</h3>
                                <p className="mt-2 max-w-xl text-lg leading-relaxed text-ink-soft">{item.text}</p>
                            </Reveal>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Pillars */}
            <section className="border-y border-line bg-white">
                <div className="site-container py-16 md:py-20">
                    <SectionHeading title={t('why_choose')} />
                    <div className="grid gap-10 md:grid-cols-3">
                        {pillars.map(({ icon: Icon, title, text }, i) => (
                            <Reveal key={title} index={i}>
                                <Icon aria-hidden className="size-10 text-brand-strong" strokeWidth={1.75} />
                                <h3 className="mt-5 text-2xl font-bold text-ink uppercase">{title}</h3>
                                <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Two audiences */}
            <section className="site-container grid gap-6 py-16 md:grid-cols-2 md:py-24">
                <Reveal className="relative isolate flex min-h-96 flex-col overflow-hidden rounded-3xl bg-ink p-8 text-white md:p-10">
                    <Tire className="absolute -right-20 -bottom-24 -z-10 w-72 opacity-60" />
                    <LocateFixed aria-hidden className="size-8 text-brand" />
                    <h2 className="mt-6 text-4xl font-bold uppercase">{t('for_drivers')}</h2>
                    <p className="mt-3 text-white/70">{t('one_simple_platform')}</p>
                    <div className="mt-auto pt-8">
                        <Link
                            href="/tire-shops"
                            className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-ink transition-colors hover:bg-brand-strong"
                        >
                            {t('find_tire_shops')}
                            <ArrowRight aria-hidden className="size-4" />
                        </Link>
                    </div>
                </Reveal>
                <Reveal index={1} className="flex flex-col rounded-3xl bg-brand p-8 text-ink md:p-10">
                    <Store aria-hidden className="size-8" />
                    <h2 className="mt-6 text-4xl font-bold uppercase">{t('for_businesses')}</h2>
                    <ul className="mt-3 space-y-2">
                        {ownerPerks.map((perk) => (
                            <li key={perk} className="flex items-start gap-2">
                                <Check aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={3} />
                                {perk}
                            </li>
                        ))}
                    </ul>
                    <Link
                        href="/register"
                        className="mt-8 inline-flex h-12 w-fit items-center gap-2 rounded-xl bg-ink px-5 font-semibold text-white transition-colors hover:bg-ink/90"
                    >
                        {t('register_free')}
                        <ArrowRight aria-hidden className="size-4" />
                    </Link>
                </Reveal>
            </section>
        </WebsiteLayout>
    );
}
