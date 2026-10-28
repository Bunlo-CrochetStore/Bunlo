'use client';

import { useState, useEffect, RefObject } from 'react';

export function useScrollProgress(containerRef: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let animationFrameId: number;

    const handleScroll = () => {
      animationFrameId = requestAnimationFrame(() => {
        const element = containerRef.current;
        if (!element) return;

        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const totalScrollableDistance = element.offsetHeight - windowHeight;

        if (totalScrollableDistance <= 0) {
          setProgress(0);
          return;
        }

        // Distance scrolled inside this container
        const currentScrolled = -rect.top;
        const rawProgress = currentScrolled / totalScrollableDistance;
        const clampedProgress = Math.min(Math.max(rawProgress, 0), 1);

        setProgress(clampedProgress);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, [containerRef]);

  return progress;
}
