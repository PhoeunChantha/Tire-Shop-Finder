import { cn } from '@/lib/utils';
import { useEffect, useId, useRef } from 'react';

const SPOKES = [0, 72, 144, 216, 288];

interface TireProps {
    className?: string;
    /** Roll in from the right on first paint. */
    enter?: boolean;
    /** Keep turning, e.g. while a search is running. Speeds up and slows down smoothly. */
    spinning?: boolean;
}

/** Decorative tire. Turns with the page scroll; only runs frames while visible and moving. */
export function Tire({ className, enter = false, spinning = false }: TireProps) {
    const pathId = useId();
    const wheel = useRef<SVGSVGElement>(null);
    const target = useRef(spinning);
    const kick = useRef<() => void>(() => {});

    useEffect(() => {
        const el = wheel.current;
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let raf = 0;
        let speed = 0;
        let turned = 0;
        let visible = true;

        const frame = () => {
            speed += ((target.current ? 7 : 0) - speed) * 0.05;
            if (speed < 0.02) speed = 0;
            turned += speed;
            el.style.transform = `rotate(${-(turned + window.scrollY * 0.22)}deg)`;
            raf = visible && (target.current || speed > 0) ? requestAnimationFrame(frame) : 0;
        };
        const run = () => {
            if (!raf && visible) raf = requestAnimationFrame(frame);
        };
        kick.current = run;

        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            run();
        });
        io.observe(el);
        window.addEventListener('scroll', run, { passive: true });

        return () => {
            cancelAnimationFrame(raf);
            io.disconnect();
            window.removeEventListener('scroll', run);
            kick.current = () => {};
        };
    }, []);

    useEffect(() => {
        target.current = spinning;
        kick.current();
    }, [spinning]);

    return (
        <div aria-hidden className={cn('pointer-events-none aspect-square', enter && 'tire-travel', className)}>
            <div className={cn('size-full', enter && 'tire-turn')}>
                <svg ref={wheel} viewBox="0 0 400 400" className="size-full">
                    <defs>
                        <path id={pathId} d="M61 200a139 139 0 1 1 278 0a139 139 0 1 1 -278 0" />
                    </defs>
                    {/* Tread blocks, carcass, sidewall */}
                    <circle cx="200" cy="200" r="191" fill="none" stroke="oklch(0.24 0.012 255)" strokeWidth="16" strokeDasharray="14 6.001" />
                    <circle cx="200" cy="200" r="186" fill="oklch(0.17 0.01 255)" />
                    <circle cx="200" cy="200" r="172" fill="none" stroke="oklch(0.27 0.012 255)" strokeWidth="2" />
                    <circle cx="200" cy="200" r="166" fill="none" stroke="oklch(0.25 0.012 255)" strokeWidth="5" strokeDasharray="3 5" />
                    <circle cx="200" cy="200" r="126" fill="none" stroke="oklch(0.3 0.012 255)" strokeWidth="2" />
                    <text fill="oklch(0.82 0.008 85)" fontSize="21" fontWeight="700" className="font-display">
                        <textPath href={`#${pathId}`} textLength="860" lengthAdjust="spacing">
                            195/65 R15 ● PHNOM PENH ● SIEM REAP ● BATTAMBANG ● KAMPOT ●
                        </textPath>
                    </text>
                    {/* Rim */}
                    <circle cx="200" cy="200" r="118" fill="oklch(0.72 0.008 255)" />
                    <circle cx="200" cy="200" r="110" fill="oklch(0.2 0.012 255)" />
                    {SPOKES.map((a) => (
                        <g key={a} transform={`rotate(${a} 200 200)`}>
                            <path d="M186 178 L174 92 Q200 84 226 92 L214 178 Z" fill="oklch(0.86 0.006 255)" />
                            <path d="M196 168 L191 98 Q200 95 209 98 L204 168 Z" fill="oklch(0.66 0.01 255)" />
                        </g>
                    ))}
                    <circle cx="200" cy="200" r="44" fill="oklch(0.8 0.008 255)" />
                    {SPOKES.map((a) => (
                        <circle key={a} cx="200" cy="168" r="5" fill="oklch(0.24 0.012 255)" transform={`rotate(${a + 36} 200 200)`} />
                    ))}
                    <circle cx="200" cy="200" r="19" fill="var(--color-brand)" stroke="oklch(0.24 0.012 255)" strokeWidth="4" />
                </svg>
            </div>
        </div>
    );
}

/** Dashed centre line of a road. `moving` scrolls it as if driving. */
export function RoadLine({ className, moving = false }: { className?: string; moving?: boolean }) {
    return (
        <div aria-hidden className={cn('h-1 overflow-hidden', className)}>
            <div className={cn('road-dashes h-full', moving && 'road-dashes-moving')} />
        </div>
    );
}
