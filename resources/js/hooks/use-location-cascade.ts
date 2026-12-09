import type { Option } from '@/types/site';
import { useEffect, useState } from 'react';

type Level = 'districts' | 'communes' | 'villages';

const endpoint: Record<Level, (id: string) => string> = {
    districts: (id) => `/api/public/districts/${id}`,
    communes: (id) => `/api/public/communes/${id}`,
    villages: (id) => `/api/public/villages/${id}`,
};

// Module-level cache: each parent is fetched once per page session.
const cache = new Map<string, Option[]>();

/** Loads child options for a parent id; clears when the parent is empty. */
function useChildren(level: Level, parentId: string) {
    const [options, setOptions] = useState<Option[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!parentId) {
            setOptions([]);
            return;
        }
        const key = `${level}:${parentId}`;
        const hit = cache.get(key);
        if (hit) {
            setOptions(hit);
            return;
        }

        const controller = new AbortController();
        setLoading(true);
        fetch(endpoint[level](parentId), { signal: controller.signal, headers: { Accept: 'application/json' } })
            .then((r) => (r.ok ? r.json() : []))
            .then((rows: Option[]) => {
                const slim = rows.map(({ id, name }) => ({ id, name }));
                cache.set(key, slim);
                setOptions(slim);
            })
            .catch(() => {})
            .finally(() => setLoading(false));

        return () => controller.abort();
    }, [level, parentId]);

    return { options, loading };
}

export interface CascadeValue {
    province_id: string;
    district_id: string;
    commune_id: string;
    village_id: string;
}

/** Province → District → Commune → Village selection with automatic child reset. */
export function useLocationCascade(initial: Partial<CascadeValue>) {
    const [value, setValue] = useState<CascadeValue>({
        province_id: initial.province_id ?? '',
        district_id: initial.district_id ?? '',
        commune_id: initial.commune_id ?? '',
        village_id: initial.village_id ?? '',
    });

    const districts = useChildren('districts', value.province_id);
    const communes = useChildren('communes', value.district_id);
    const villages = useChildren('villages', value.commune_id);

    const set = (field: keyof CascadeValue, id: string) => {
        setValue((prev) => {
            switch (field) {
                case 'province_id':
                    return { province_id: id, district_id: '', commune_id: '', village_id: '' };
                case 'district_id':
                    return { ...prev, district_id: id, commune_id: '', village_id: '' };
                case 'commune_id':
                    return { ...prev, commune_id: id, village_id: '' };
                default:
                    return { ...prev, village_id: id };
            }
        });
    };

    const reset = () => setValue({ province_id: '', district_id: '', commune_id: '', village_id: '' });

    /** Set every level in one go (e.g. from GPS); children then load for the new parents. */
    const fill = (next: Partial<CascadeValue>) =>
        setValue({
            province_id: next.province_id ?? '',
            district_id: next.district_id ?? '',
            commune_id: next.commune_id ?? '',
            village_id: next.village_id ?? '',
        });

    return { value, set, reset, fill, districts, communes, villages };
}
