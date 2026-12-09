import { Button } from '@/components/ui/button';
import { getImageUrl } from '@/lib/imageHelper';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Banner {
    id: number;
    title: string;
    descriptions: string;
    image: string | null;
    url: string | null;
    sort_order: number;
}

interface BannerCarouselProps {
    banners: Banner[];
    autoPlay?: boolean;
    autoPlayInterval?: number;
    className?: string;
    backgroundOnly?: boolean;
}

export function BannerCarousel({ banners, autoPlay = true, autoPlayInterval = 10000, className = '', backgroundOnly = false }: BannerCarouselProps) {
    const { t } = useTranslation();
    const [currentIndex, setCurrentIndex] = useState(0);

    const nextSlide = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, [banners.length]);

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
    };

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
    };

    useEffect(() => {
        if (autoPlay && banners.length > 1) {
            const interval = setInterval(nextSlide, autoPlayInterval);
            return () => clearInterval(interval);
        }
    }, [autoPlay, autoPlayInterval, banners.length, nextSlide]);

    if (banners.length === 0) {
        return null;
    }

    const handleBannerClick = (banner: Banner) => {
        if (banner.url) {
            window.open(banner.url, '_blank', 'noopener,noreferrer');
        }
    };

    const isBackground = className.includes('h-full') || backgroundOnly;

    return (
        <div className={`relative w-full ${className}`}>
            <div className={`relative overflow-hidden bg-gray-100 ${isBackground ? 'h-full' : 'aspect-[3/1] rounded-lg md:aspect-[4/1]'}`}>
                {banners.map((banner, index) => (
                    <div
                        key={banner.id}
                        className={`absolute inset-0 transition-opacity duration-500 ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}
                    >
                        {banner.image ? (
                            <div
                                className={`relative h-full w-full ${banner.url && !backgroundOnly ? 'cursor-pointer' : ''}`}
                                onClick={() => !backgroundOnly && handleBannerClick(banner)}
                            >
                                <img
                                    src={getImageUrl(banner.image, 'banners')}
                                    alt={banner.title}
                                    className="h-full w-full object-fill"
                                    onError={(e) => {
                                        console.error('Failed to load banner image:', banner.image);
                                        (e.target as HTMLImageElement).src = getImageUrl(null, 'banners');
                                    }}
                                />
                                {/* Only show overlay and content if not used as background */}
                                {!backgroundOnly && !isBackground && (
                                    <>
                                        <div className="bg-opacity-40 absolute inset-0 bg-black" />
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="max-w-4xl px-4 text-center text-white">
                                                <h2 className="mb-2 text-2xl font-bold md:mb-4 md:text-4xl lg:text-5xl">{banner.title}</h2>
                                                {banner.descriptions && (
                                                    <p className="mb-4 text-sm opacity-90 md:text-lg lg:text-xl">{banner.descriptions}</p>
                                                )}
                                                {banner.url && (
                                                    <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-sm backdrop-blur-sm md:text-base">
                                                        <ExternalLink className="h-4 w-4" />
                                                        <span>{t('au_click_learn_more')}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-r from-blue-600 to-blue-800">
                                {!isBackground && (
                                    <div className="max-w-4xl px-4 text-center text-white">
                                        <h2 className="mb-2 text-2xl font-bold md:mb-4 md:text-4xl lg:text-5xl">{banner.title}</h2>
                                        {banner.descriptions && (
                                            <p className="mb-4 text-sm opacity-90 md:text-lg lg:text-xl">{banner.descriptions}</p>
                                        )}
                                        {banner.url && (
                                            <Button variant="secondary" className="mt-4" onClick={() => handleBannerClick(banner)}>
                                                <ExternalLink className="mr-2 h-4 w-4" />
                                                {t('au_learn_more')}
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Navigation Buttons - Only show when not used as background */}
            {banners.length > 1 && !backgroundOnly && !isBackground && (
                <>
                    <Button
                        variant="outline"
                        size="sm"
                        className="absolute top-1/2 left-2 z-10 -translate-y-1/2 bg-white/80 shadow-lg backdrop-blur-sm hover:bg-white"
                        onClick={prevSlide}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        className="absolute top-1/2 right-2 z-10 -translate-y-1/2 bg-white/80 shadow-lg backdrop-blur-sm hover:bg-white"
                        onClick={nextSlide}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>

                    {/* Dots Indicator */}
                    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                        {banners.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => goToSlide(index)}
                                className={`h-2 w-2 rounded-full transition-colors ${
                                    index === currentIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/75'
                                }`}
                                aria-label={t('au_go_to_slide', { n: index + 1 })}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
