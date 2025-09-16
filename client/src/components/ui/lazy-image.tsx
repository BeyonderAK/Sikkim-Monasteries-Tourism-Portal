import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  showPlaceholder?: boolean;
  placeholderClassName?: string;
}

export default function LazyImage({
  src,
  alt,
  className,
  fallbackSrc,
  showPlaceholder = true,
  placeholderClassName,
  ...props
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);

  // Robust Intersection Observer that handles multiple parent animations
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Clear any pending reset timeouts
            if (timeoutId) clearTimeout(timeoutId);
            setIsInView(true);
          } else {
            // Use a timeout to avoid flickering during parent animations
            // Only reset if the image hasn't loaded and stays out of view
            if (!isLoaded) {
              timeoutId = setTimeout(() => {
                setIsInView(false);
              }, 150); // Small delay to handle animation transitions
            }
          }
        });
      },
      {
        root: null,
        rootMargin: '600px', // Much larger margin for earlier loading
        threshold: 0,
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      observer.disconnect();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isLoaded]); // Re-run if loading state changes

  const handleLoad = () => {
    setIsLoaded(true);
    setHasError(false); // Reset error state on successful load
  };

  const handleError = () => {
    console.log(`Image failed to load: ${src} (attempt ${retryCount + 1})`);
    
    // Retry external images (like Unsplash) up to 3 times with faster retries
    if ((src.includes('unsplash.com') || src.includes('http')) && retryCount < 3) {
      setTimeout(() => {
        if (!isLoaded && !hasError) {
          setRetryCount(prev => prev + 1);
          // Force a re-render by slightly modifying the src
          const img = imgRef.current;
          if (img) {
            img.src = src + (src.includes('?') ? '&' : '?') + 'retry=' + (retryCount + 1);
          }
        }
      }, 150 * (retryCount + 1)); // Even faster retry delays
      return;
    }
    
    setHasError(true);
    
    // Try alternative path if this is a local image
    if (src.startsWith('/') && !src.startsWith('/images/') && !hasError) {
      return;
    }
    
    if (fallbackSrc) {
      setIsLoaded(true);
    }
  };

  // Reset states when src changes to handle dynamic image updates
  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
    setIsInView(false);
    setRetryCount(0);
  }, [src]);

  // Smart image source selection with robust fallbacks
  const getImageSrc = () => {
    if (hasError && fallbackSrc) {
      return fallbackSrc;
    }
    
    // If src starts with '/' and doesn't exist, try multiple fallback paths
    if (src.startsWith('/') && !src.startsWith('/images/')) {
      // For paths like '/nathula-pass.jpg', try '/images/nathula-pass.jpg' first
      return src;
    }
    
    return src;
  };
  
  const imageSrc = getImageSrc();

  return (
    <div
      ref={imgRef}
      className={cn('relative overflow-hidden', className)}
      {...props}
    >
      {/* Placeholder */}
      {showPlaceholder && !isLoaded && (
        <div
          className={cn(
            'absolute inset-0 bg-muted/50 flex items-center justify-center transition-opacity duration-150',
            placeholderClassName
          )}
        >
          <div className="w-6 h-6 border-2 border-muted-foreground/30 border-t-muted-foreground/70 rounded-full animate-spin" />
        </div>
      )}

      {/* Actual Image */}
      {isInView && (
        <img
          src={imageSrc}
          alt={alt}
          className={cn(
            'w-full h-full object-cover transition-opacity duration-150',
            isLoaded ? 'opacity-100' : 'opacity-0',
            className
          )}
          onLoad={handleLoad}
          onError={handleError}
          loading="eager" // Use eager loading since we're already lazy loading with Intersection Observer
          decoding="async"
          {...props}
        />
      )}
    </div>
  );
}