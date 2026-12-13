/** Shapes returned by the public-site API resources (BusinessCardResource / BusinessDetailResource). */

export interface ShopCard {
    id: number;
    slug: string;
    name: string;
    descriptions: string | null;
    image: string | null;
    location: string;
    formatted_hours: string | null;
    services?: string[];
    rating: number;
    reviews_count: number;
    distance: number | null;
}

export interface ShopReview {
    id: number;
    rate: number;
    comment: string | null;
    created_at: string | null;
    author: string | null;
}

export interface ShopService {
    id: number;
    name: string;
    price: string | number | null;
    currency?: string;
    descriptions: string | null;
}

export interface ShopDetail {
    id: number;
    slug: string;
    name: string;
    descriptions: string | null;
    image: string | null;
    /** Gallery, cover first. */
    images: string[];
    latitude: string | null;
    longitude: string | null;
    formatted_hours: string | null;
    opening_time: string | null;
    closing_time: string | null;
    address: string;
    district: string | null;
    phone: string | null;
    owner_name: string | null;
    /** Set for imported listings: where the facts came from. */
    source_url: string | null;
    rating: number;
    reviews_count: number;
    services: ShopService[];
    reviews: ShopReview[];
    seo: {
        title: string | null;
        description: string | null;
        image: string | null;
        keywords: string[] | null;
    };
}

export interface Banner {
    id: number;
    title: string;
    descriptions: string;
    image: string | null;
    url: string | null;
    sort_order: number;
}

export interface Option {
    id: number;
    name: string;
}

export interface PageLink {
    url: string | null;
    label: string;
    active: boolean;
}

/** Laravel ResourceCollection over a LengthAwarePaginator. */
export interface ResourcePage<T> {
    data: T[];
    meta: {
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
        links: PageLink[];
    };
}
