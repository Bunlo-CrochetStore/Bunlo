'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { HERO_PERIMETER_PHOTOS } from '@bunlo/shared';
import { useScrollProgress } from '../hooks/useScrollProgress';

interface HeroRadialDispersionProps {
  onShopClick?: () => void;
}

export const HeroRadialDispersion: React.FC<HeroRadialDispersionProps> = ({ onShopClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(containerRef);

  // Subtitle & CTA fade out early (p in [0, 0.40])
  const subOpacity = Math.max(0, 1.0 - progress / 0.40);

  const handleCtaClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onShopClick) {
      onShopClick();
    } else {
      const shopEl = document.querySelector('#shop');
      if (shopEl) {
        shopEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative h-[215vh] w-full bg-[#FFFFFF]"
      aria-label="BUNLO Hero Showcase"
    >
      {/* Sticky 100vh Viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center select-none">
        {/* 12 Perimeter Radial Floating Photos */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {HERO_PERIMETER_PHOTOS.map((photo, index) => {
            // Angle around perimeter starting from top
            const theta = (index * (2 * Math.PI)) / 12 - Math.PI / 2;
            const cosT = Math.cos(theta);
            const sinT = Math.sin(theta);

            // Elliptical rest position around center
            const rxPercent = 38 * cosT; // -38% to +38% horizontal
            const ryPercent = 34 * sinT; // -34% to +34% vertical

            // Dispersion vector
            const dispersionDistance = 240; // px
            const dx = progress * dispersionDistance * cosT;
            const dy = progress * dispersionDistance * sinT;

            // Transformation parameters
            const scale = 1.0 + progress * 0.18;
            const blur = progress * 22; // 0px to 22px
            const opacity =
              progress < 0.2
                ? 1.0
                : Math.max(0, 1.0 - (progress - 0.2) / 0.75);

                        const leftPercent = (50 + rxPercent).toFixed(3);
            const topPercent = (50 + ryPercent).toFixed(3);
            const isScrolling = progress > 0;

            return (
              <div
                key={photo.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 will-change-transform"
                style={{
                  left: `${leftPercent}%`,
                  top: `${topPercent}%`,
                }}
              >
                <div
                  className="w-24 sm:w-32 md:w-40 lg:w-44 aspect-[4/5] relative overflow-hidden bg-neutral-100 shadow-sm border border-black/5"
                  style={
                    isScrolling
                      ? {
                          transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0px) scale(${scale.toFixed(4)})`,
                          filter: `blur(${blur.toFixed(2)}px)`,
                          opacity,
                          transition: 'opacity 0.05s linear',
                        }
                      : undefined
                  }
                >
                  <Image
                    src={photo.url}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 640px) 96px, (max-width: 1024px) 160px, 176px"
                    className="object-cover"
                    priority={index < 4}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Centerpiece Editorial Content */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto flex flex-col items-center pointer-events-auto">
          {/* Main Title - remains crisp throughout the scroll sequence */}
          <h1 className="font-sans font-extrabold text-3xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-[#111111] uppercase leading-[1.08] max-w-3xl">
            COLORFUL ALPACA KNITWEAR
          </h1>

          {/* Hairline Divider & Subtitle & CTA — Fade out cleanly at p in [0, 0.40] */}
          <div
            className="flex flex-col items-center w-full transition-opacity duration-150"
            style={{
              opacity: subOpacity,
              pointerEvents: subOpacity <= 0.05 ? 'none' : 'auto',
            }}
          >
            <div className="w-16 sm:w-24 h-[1px] bg-[#111111] my-5 sm:my-7" />

            <p className="font-sans text-xs sm:text-sm font-medium tracking-[0.22em] text-neutral-600 uppercase max-w-md mx-auto text-center leading-relaxed">
              HAND-KNIT SWEATERS, CARDIGANS &amp; ACCESSORIES IN JOYOUS PATTERNS
            </p>

            <div className="mt-8">
              <a
                href="#shop"
                onClick={handleCtaClick}
                className="inline-block px-8 py-3.5 border border-[#111111] rounded-full text-xs sm:text-sm font-sans font-bold uppercase tracking-[0.18em] text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition-all duration-300"
              >
                SHOP THE COLLECTION
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
