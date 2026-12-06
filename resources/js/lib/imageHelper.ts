/**
 * Upload URLs. The server shares `uploadsUrl` (Inertia prop): "/uploads" locally,
 * the Neon Object Storage bucket URL in production. Set once in app.tsx.
 */
let uploadsBaseUrl = '/uploads';

export function setUploadsBaseUrl(url: unknown): void {
    if (typeof url === 'string' && url) {
        uploadsBaseUrl = url.replace(/\/+$/, '');
    }
}

/**
 * Get the public URL for a stored image filename.
 *
 * @param image - The image filename (or a legacy "uploads/..." path, or a full URL)
 * @param path - The folder inside uploads (e.g. "businesses")
 */
export function getImageUrl(image: string | null | undefined, path: string): string {
    if (!image) {
        return `${uploadsBaseUrl}/default-image.jpeg`;
    }
    if (/^(https?:|blob:|data:)/.test(image)) {
        return image;
    }

    // Legacy values stored as "uploads/<folder>/<file>"
    const legacy = image.replace(/^\/?uploads\//, '');
    if (legacy !== image) {
        return `${uploadsBaseUrl}/${legacy}`;
    }

    return `${uploadsBaseUrl}/${path.replace(/^\/|\/$/g, '')}/${image}`;
}
