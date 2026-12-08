/**
 * Shop photos are shrunk in the browser before upload: phones produce 5–15 MB images,
 * while the whole request must stay under Vercel's 4.5 MB body limit.
 * Limits mirror app/Http/Requests/BusinessFormRequest.php.
 */
export const PHOTO_LIMITS = {
    maxPhotos: 10,
    /** Largest original we accept from the picker. */
    maxPickMb: 15,
    /** Server per-file limit after compression. */
    maxUploadKb: 4096,
    /** Server limit for all new photos in one save. */
    maxTotalKb: 4300,
    minWidth: 400,
    minHeight: 300,
    /** Longest side after resizing. */
    maxSide: 1920,
    quality: 0.82,
    types: ['image/jpeg', 'image/png', 'image/webp'],
} as const;

export type PhotoProblem = { kind: 'not_image' } | { kind: 'too_big'; sizeMb: number } | { kind: 'too_small'; width: number; height: number };

export class PhotoError extends Error {
    constructor(public problem: PhotoProblem) {
        super(problem.kind);
    }
}

function loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new PhotoError({ kind: 'not_image' }));
        };
        img.src = url;
    });
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
}

/** Validates and resizes one photo. Throws PhotoError when it can't be used. */
export async function preparePhoto(file: File): Promise<File> {
    if (!(PHOTO_LIMITS.types as readonly string[]).includes(file.type)) {
        throw new PhotoError({ kind: 'not_image' });
    }
    if (file.size > PHOTO_LIMITS.maxPickMb * 1024 * 1024) {
        throw new PhotoError({ kind: 'too_big', sizeMb: file.size / 1024 / 1024 });
    }

    const img = await loadImage(file);
    const { naturalWidth: w, naturalHeight: h } = img;
    if (w < PHOTO_LIMITS.minWidth || h < PHOTO_LIMITS.minHeight) {
        throw new PhotoError({ kind: 'too_small', width: w, height: h });
    }

    const scale = Math.min(1, PHOTO_LIMITS.maxSide / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Step quality down until it fits; small originals that are already light are kept as-is.
    for (const quality of [PHOTO_LIMITS.quality, 0.7, 0.55]) {
        const blob = await toBlob(canvas, quality);
        if (!blob) break;
        if (blob.size <= PHOTO_LIMITS.maxUploadKb * 1024) {
            if (scale === 1 && file.size <= blob.size) return file;
            return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
        }
    }

    if (file.size <= PHOTO_LIMITS.maxUploadKb * 1024) return file;
    throw new PhotoError({ kind: 'too_big', sizeMb: file.size / 1024 / 1024 });
}
