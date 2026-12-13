import { useEffect, useRef, useState, type ReactNode } from 'react';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True once the element has entered the viewport (stays true). */
function useInView<T extends Element>(margin = '0px 0px -10% 0px') {
    const ref = useRef<T>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (!('IntersectionObserver' in window)) {
            setInView(true);
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setInView(true);
                io.disconnect();
            },
            { rootMargin: margin },
        );
        io.observe(el);

        return () => io.disconnect();
    }, [margin]);

    return { ref, inView };
}

interface RevealProps {
    children?: ReactNode;
    className?: string;
    /** up: rise and fade. draw: grow from the left. pop: scale in. */
    effect?: 'up' | 'draw' | 'pop';
    /** Position in a group; each step waits 60ms, capped so long lists never lag. */
    index?: number;
}

/** Plays a one-time entrance when scrolled into view. Styles: `[data-reveal]` in app.css. */
export function Reveal({ children, className, effect = 'up', index = 0 }: RevealProps) {
    const { ref, inView } = useInView<HTMLDivElement>();

    return (
        <div
            ref={ref}
            data-reveal={effect}
            data-in={inView || undefined}
            style={index ? { transitionDelay: `${Math.min(index, 5) * 60}ms` } : undefined}
            className={className}
        >
            {children}
        </div>
    );
}

/** Number that counts up the first time it is seen. */
export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
    const { ref, inView } = useInView<HTMLSpanElement>('0px');
    const [shown, setShown] = useState(() => (reducedMotion() ? value : 0));

    useEffect(() => {
        if (!inView) return;
        if (reducedMotion()) {
            setShown(value);
            return;
        }
        const start = performance.now();
        let raf = requestAnimationFrame(function tick(now) {
            const p = Math.max(0, Math.min(1, (now - start) / 1100));
            setShown(value * (1 - Math.pow(1 - p, 4)));
            if (p < 1) raf = requestAnimationFrame(tick);
        });

        return () => cancelAnimationFrame(raf);
    }, [inView, value]);

    const format = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

    return (
        <span ref={ref} className="tabular-nums">
            <span aria-hidden>{format(shown)}</span>
            <span className="sr-only">{format(value)}</span>
        </span>
    );
}
