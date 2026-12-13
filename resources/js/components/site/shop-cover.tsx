import { cn } from '@/lib/utils';

const LOOKS = [
    { bg: 'bg-ink', text: 'text-white', road: 'bg-brand' },
    { bg: 'bg-brand', text: 'text-ink', road: 'bg-ink' },
    { bg: 'bg-[oklch(0.38_0.08_155)]', text: 'text-white', road: 'bg-brand' },
    { bg: 'bg-[oklch(0.4_0.07_250)]', text: 'text-white', road: 'bg-brand' },
];

/** Same name, same colour, on every page. */
function lookFor(name: string) {
    let hash = 0;
    for (const char of name) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
    return LOOKS[hash % LOOKS.length];
}

/** Drawn signboard for shops without a photo. Below 10rem wide only the tire shows. */
export function ShopCover({ name, alt = name, className }: { name: string; alt?: string; className?: string }) {
    const look = lookFor(name);

    return (
        <div
            className={cn('@container relative overflow-hidden', look.bg, className)}
            {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
        >
            <div aria-hidden className="absolute inset-0 tread-pattern" />
            <CoverTire className="absolute top-1/2 left-1/2 w-[78%] -translate-1/2 @min-[10rem]:left-[86%] @min-[10rem]:w-[64%]" />
            <div
                aria-hidden
                className="absolute inset-y-0 left-0 hidden w-[53%] flex-col justify-end gap-[3cqw] pb-[7cqw] pl-[6cqw] @min-[10rem]:flex"
            >
                <span
                    className={cn(
                        'line-clamp-3 font-display text-[8.5cqw] leading-[1.02] font-bold text-balance uppercase km:text-[6.5cqw] km:leading-[1.5]',
                        look.text,
                    )}
                >
                    {name}
                </span>
                <span className="flex gap-[2cqw]">
                    {[0, 1, 2].map((i) => (
                        <span key={i} className={cn('h-[1.2cqw] w-[8cqw]', look.road)} />
                    ))}
                </span>
            </div>
        </div>
    );
}

function CoverTire({ className }: { className?: string }) {
    return (
        <svg aria-hidden viewBox="0 0 400 400" className={className}>
            <circle cx="200" cy="200" r="191" fill="none" stroke="oklch(0.3 0.012 255)" strokeWidth="16" strokeDasharray="14 6.001" />
            <circle cx="200" cy="200" r="186" fill="oklch(0.15 0.01 255)" />
            <circle cx="200" cy="200" r="164" fill="none" stroke="oklch(0.34 0.012 255)" strokeWidth="4" />
            <circle cx="200" cy="200" r="118" fill="oklch(0.72 0.008 255)" />
            <circle cx="200" cy="200" r="108" fill="oklch(0.2 0.012 255)" />
            {[0, 72, 144, 216, 288].map((a) => (
                <path key={a} d="M186 178 L174 92 Q200 84 226 92 L214 178 Z" fill="oklch(0.86 0.006 255)" transform={`rotate(${a} 200 200)`} />
            ))}
            <circle cx="200" cy="200" r="44" fill="oklch(0.8 0.008 255)" />
            <circle cx="200" cy="200" r="19" fill="var(--color-brand)" stroke="oklch(0.24 0.012 255)" strokeWidth="4" />
        </svg>
    );
}
