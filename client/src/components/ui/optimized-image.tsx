import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  webpSrc?: string;
  priority?: boolean;
  sizes?: string;
  quality?: number;
}

export default function OptimizedImage({
  src,
  alt,
  className,
  webpSrc,
  priority = false,
  sizes,
  quality = 75,
  ...props
}: OptimizedImageProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Generate WebP and fallback sources
  const getOptimizedSrc = () => {
    if (webpSrc) return webpSrc;
    
    // If it's an external URL (like Unsplash), add optimization parameters
    if (src.includes('unsplash.com')) {
      return `${src}&fm=webp&q=${quality}`;
    }
    
    // For local images, assume WebP version exists
    if (src.includes('.jpg') || src.includes('.jpeg')) {
      return src.replace(/\.(jpg|jpeg)$/, '.webp');
    }
    
    return src;
  };

  const handleLoad = () => {
    setImageLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
    setImageLoaded(true);
  };

  return (
    <picture className={cn('block', className)}>
      {/* WebP source for modern browsers */}
      {!hasError && (
        <source
          srcSet={getOptimizedSrc()}
          type="image/webp"
          sizes={sizes}
        />
      )}
      
      {/* Fallback to original format */}
      <img
        src={hasError ? src : getOptimizedSrc()}
        alt={alt}
        className={cn(
          'w-full h-full object-cover transition-opacity duration-300',
          imageLoaded ? 'opacity-100' : 'opacity-0'
        )}
        onLoad={handleLoad}
        onError={handleError}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        sizes={sizes}
        {...props}
      />
    </picture>
  );
}