'use client';

import { getHeroFramePath } from '@/features/hero/services/hero.mock';
import { useEffect, useRef, useState } from 'react';

export function useFrameSequence(variantConfig) {
  const cacheRef = useRef({});
  const imagesRef = useRef([]);
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!variantConfig) return;

    const { key, folder, frameCount } = variantConfig;

    // لو المقاس ده اتحمّل قبل كده، استخدمه فوراً من الكاش
    if (cacheRef.current[key]) {
      imagesRef.current = cacheRef.current[key];
      setProgress(100);
      setIsLoaded(true);
      return;
    }

    let isCancelled = false;
    let settledCount = 0;
    const loadedImages = new Array(frameCount);

    setIsLoaded(false);
    setProgress(0);

    const handleSettled = () => {
      if (isCancelled) return;
      settledCount += 1;
      setProgress(Math.round((settledCount / frameCount) * 100));

      if (settledCount === frameCount) {
        cacheRef.current[key] = loadedImages;
        imagesRef.current = loadedImages;
        setIsLoaded(true);
      }
    };

    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = getHeroFramePath(folder, i + 1);

      img.onload = () => {
        loadedImages[i] = img;
        handleSettled();
      };

      img.onerror = () => {
        loadedImages[i] = null;
        handleSettled();
      };
    }

    return () => {
      isCancelled = true;
    };
  }, [variantConfig]);

  return { imagesRef, progress, isLoaded };
}