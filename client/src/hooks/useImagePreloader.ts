import { useEffect } from 'react';

export function useImagePreloader(imagePaths: string[]) {
  useEffect(() => {
    const preloadImage = (src: string) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = reject;
        img.src = src;
      });
    };

    // Preload critical images
    const preloadImages = async () => {
      try {
        await Promise.all(imagePaths.map(preloadImage));
      } catch (error) {
        console.warn('Some images failed to preload:', error);
      }
    };

    // Only preload if we're not on a slow connection
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      if (connection && connection.effectiveType !== 'slow-2g' && connection.effectiveType !== '2g') {
        preloadImages();
      }
    } else {
      // If we can't detect connection, preload anyway
      preloadImages();
    }
  }, [imagePaths]);
}