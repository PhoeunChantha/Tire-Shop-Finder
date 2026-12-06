import { useCallback, useState } from 'react';

export interface Coords {
    lat: number;
    lng: number;
    accuracy?: number;
}

type GeoError = 'unsupported' | 'denied' | 'unavailable' | 'timeout';

/**
 * One-shot browser geolocation. Returns a promise so callers can chain a search,
 * and exposes `locating` / `error` for UI state.
 */
export function useGeolocation() {
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState<GeoError | null>(null);

    const locate = useCallback((): Promise<Coords> => {
        return new Promise((resolve, reject) => {
            if (!('geolocation' in navigator)) {
                setError('unsupported');
                reject('unsupported');
                return;
            }

            setLocating(true);
            setError(null);

            navigator.geolocation.getCurrentPosition(
                ({ coords }) => {
                    setLocating(false);
                    resolve({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy });
                },
                (err) => {
                    const code: GeoError = err.code === err.PERMISSION_DENIED ? 'denied' : err.code === err.TIMEOUT ? 'timeout' : 'unavailable';
                    setLocating(false);
                    setError(code);
                    reject(code);
                },
                { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
            );
        });
    }, []);

    return { locate, locating, error };
}
