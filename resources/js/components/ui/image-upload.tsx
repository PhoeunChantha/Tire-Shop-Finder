import React, { useRef, useState } from 'react';
import { getImageUrl } from '@/lib/imageHelper';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ImageUploadProps {
    label: string;
    value?: string | File | null;
    onChange: (file: File | null, url?: string) => void;
    accept?: string;
    maxSize?: number; // in MB
    preview?: boolean;
    placeholder?: string;
    error?: string;
    className?: string;
    allowUrl?: boolean;
    uploadFolder?: string; // Upload folder for path resolution
}

export function ImageUpload({
    label,
    value,
    onChange,
    accept = "image/*",
    maxSize = 5,
    preview = true,
    placeholder = "Select an image or enter URL",
    error,
    className = "",
    allowUrl = false,
    uploadFolder = "banners",
}: ImageUploadProps) {
    const { t } = useTranslation();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [dragActive, setDragActive] = useState(false);
    // Removed URL-related state since allowUrl is now false by default

    const handleFileSelect = (file: File) => {
        if (file.size > maxSize * 1024 * 1024) {
            alert(t('ui_file_too_large', { mb: maxSize }));
            return;
        }

        onChange(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);

        const files = Array.from(e.dataTransfer.files);
        const imageFile = files.find(file => file.type.startsWith('image/'));
        
        if (imageFile) {
            handleFileSelect(imageFile);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleClear = () => {
        onChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const getPreviewUrl = () => {
        if (value instanceof File) {
            return URL.createObjectURL(value);
        }
        if (typeof value === 'string' && value) {
            // Handle different URL formats
            if (value.startsWith('http://') || value.startsWith('https://')) {
                return value; // Full URL
            }
            // Filenames and legacy "uploads/..." paths resolve through the uploads disk URL
            return getImageUrl(value, uploadFolder);
        }
        return null;
    };

    const getFileName = () => {
        if (value instanceof File) {
            return value.name;
        }
        if (typeof value === 'string' && value) {
            return value.split('/').pop() || value;
        }
        return null;
    };

    const previewUrl = getPreviewUrl();

    return (
        <div className={`space-y-3 ${className}`}>
            <Label className="flex items-center gap-2">
                {/* <ImageIcon className="w-4 h-4" /> */}
                {label}
            </Label>

            <div
                    className={`
                        border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer
                        ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
                        ${error ? 'border-red-500' : ''}
                        hover:border-gray-400 hover:bg-gray-50
                    `}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={accept}
                        onChange={handleFileChange}
                        className="hidden"
                    />

                    {value ? (
                        <div className="space-y-2">
                            <div className="text-sm font-medium text-green-600">
                                ✓ {getFileName()}
                            </div>
                            {value instanceof File && (
                                <div className="text-xs text-muted-foreground">
                                    {(value.size / (1024 * 1024)).toFixed(2)} MB
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Upload className="w-8 h-8 mx-auto text-gray-400" />
                            <div className="text-sm">
                                <span className="font-medium text-blue-600">{t('ui_click_to_upload')}</span>
                                <span className="text-gray-600"> {t('ui_or_drag_drop')}</span>
                            </div>
                            <div className="text-xs text-gray-500">
                                {t('ui_image_types_limit', { mb: maxSize })}
                            </div>
                        </div>
                    )}
                </div>

            {preview && previewUrl && (
                <div className="relative">
                    <img
                        src={previewUrl}
                        alt={t('ui_preview')}
                        className="w-full max-w-md h-32 object-cover rounded-lg border"
                        onError={(e) => {
                            console.error('Image preview failed to load:', previewUrl);
                            console.error('Original value:', value);
                            e.currentTarget.style.display = 'none';
                        }}
                        onLoad={() => {
                            console.log('Image preview loaded successfully:', previewUrl);
                        }}
                    />
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={handleClear}
                    >
                        <X className="w-4 h-4" />
                    </Button>
                </div>
            )}
            {value && !preview && (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClear}
                >
                    <X className="w-4 h-4 mr-2" />
                    {t('ui_clear')}
                </Button>
            )}

            {error && (
                <p className="text-sm text-red-500">{error}</p>
            )}

            <p className="text-sm text-muted-foreground">
                {t('ui_social_image_hint')}
            </p>
        </div>
    );
}