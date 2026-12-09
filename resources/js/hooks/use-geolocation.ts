import { useCallback, useState } from 'react';

export interface Coords {
    lat: number;
    lng: number;
    accuracy?: number;
    /** True when the position came from the visitor's IP (city-level), not the device. */
    approximate?: boolean;
}

type GeoError = 'unsupported' | 'denied' | 'unavailable' | 'timeout';

const toGeoError = (err: GeolocationPositionError): GeoError =>
    err.code === err.PERMISSION_DENIED ? 'denied' : err.code === err.TIMEOUT ? 'timeout' : 'unavailable';

const getPosition = (options: PositionOptions) =>
    new Promise<GeolocationPosition>((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, options));

/** City-level fallback from the server (Vercel edge geo headers). Null when unknown. */
async function ipLocation(): Promise<Coords | null> {
    try {
        const res = await fetch('/api/public/ip-location', { headers: { Accept: 'application/json' } });
        if (res.status !== 200) return null;
        const { lat, lng } = (await res.json()) as { lat: number; lng: number };
        return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng, approximate: true } : null;
    } catch {
        return null;
    }
}

/**
 * One-shot location with fallbacks, so desktops without GPS still work:
 * 1. precise (GPS) → 2. network/Wi-Fi → 3. approximate IP location.
 * A user who blocked location is respected: no fallback after "denied".
 */
export function useGeolocation() {
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState<GeoError | null>(null);

    /** `precise`: device position only, never the IP guess (e.g. pinning a shop). */
    const locate = useCallback(async ({ precise = false }: { precise?: boolean } = {}): Promise<Coords> => {
        setLocating(true);
        setError(null);

        let failure: GeoError = 'unsupported';

        try {
            if ('geolocation' in navigator) {
                const attempts: PositionOptions[] = [
                    { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
                    { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
                ];

                for (const options of attempts) {
                    try {
                        const { coords } = await getPosition(options);
                        return { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy };
                    } catch (err) {
                        failure = toGeoError(err as GeolocationPositionError);
                        if (failure === 'denied') throw failure;
                    }
                }
            }

            const approx = precise ? null : await ipLocation();
            if (approx) return approx;

            throw failure;
        } catch (err) {
            const code = (typeof err === 'string' ? err : failure) as GeoError;
            setError(code);
            throw code;
        } finally {
            setLocating(false);
        }
    }, []);

    return { locate, locating, error };
}
