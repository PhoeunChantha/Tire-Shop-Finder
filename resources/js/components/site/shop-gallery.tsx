import { ShopImage } from '@/components/site/shop-image';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

/** Shop detail photos: large active photo + thumbnail strip (only when there is more than one). */
export function ShopGallery({ images, name }: { images: (string | null)[]; name: string }) {
    const photos = images.filter((src): src is string => Boolean(src));
    const [active, setActive] = useState(0);
    const count = photos.length;
    const go = (step: number) => setActive((i) => (i + step + count) % count);

    return (
        <div className="flex min-w-0 flex-col gap-3">
            <div className="relative">
                <ShopImage
                    key={photos[active] ?? 'none'}
                    src={photos[active] ?? null}
                    alt={count > 1 ? `${name} – ${active + 1}/${count}` : name}
                    name={name}
                    eager
                    className="aspect-[16/10] w-full rounded-2xl border border-line lg:max-h-[420px]"
                />
                {count > 1 && (
                    <>
                        <NavButton side="left" onClick={() => go(-1)} />
                        <NavButton side="right" onClick={() => go(1)} />
                        <span className="absolute right-3 bottom-3 rounded-full bg-ink/75 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
                            {active + 1} / {count}
                        </span>
                    </>
                )}
            </div>

            {count > 1 && (
                <ul className="flex gap-2 overflow-x-auto pb-1">
                    {photos.map((src, i) => (
                        <li key={src} className="shrink-0">
                            <button
                                type="button"
                                onClick={() => setActive(i)}
                                aria-label={`${name} ${i + 1}`}
                                aria-current={i === active}
                                className={cn(
                                    'block overflow-hidden rounded-lg border-2 transition-opacity',
                                    i === active ? 'border-brand' : 'border-transparent opacity-70 hover:opacity-100',
                                )}
                            >
                                <ShopImage src={src} alt="" name={name} className="h-16 w-24" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function NavButton({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
    const Icon = side === 'left' ? ChevronLeft : ChevronRight;
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={side === 'left' ? 'Previous photo' : 'Next photo'}
            className={cn(
                'absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition-colors hover:bg-white',
                side === 'left' ? 'left-3' : 'right-3',
            )}
        >
            <Icon className="size-5" />
        </button>
    );
}
