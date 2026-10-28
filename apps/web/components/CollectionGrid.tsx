'use client';

import React from 'react';
import Image from 'next/image';
import { Product } from '@bunlo/shared';

interface CollectionGridProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const CollectionGrid: React.FC<CollectionGridProps> = ({
  products,
  onSelectProduct,
}) => {
  const formatPrice = (cents: number) => {
    const dollars = cents / 100;
    return dollars % 1 === 0 ? `$${dollars}` : `$${dollars.toFixed(2)}`;
  };

  return (
    <section id="shop" className="py-24 sm:py-32 px-6 max-w-7xl mx-auto scroll-mt-16">
      {/* Header Eyebrow & Title */}
      <div className="text-center mb-16 sm:mb-20">
        <p className="font-mono text-xs tracking-[0.28em] text-[#E84A27] uppercase mb-3">
          THE COLLECTION
        </p>
        <h2 className="font-sans font-extrabold text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-[#111111]">
          KNITWEAR IN FULL COLOR
        </h2>
        <div className="w-12 h-[1px] bg-[#111111] mx-auto mt-6" />
      </div>

      {/* 3-Column Editorial Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 lg:gap-12">
        {products.map((product) => {
          const primaryImage =
            product.images.find((img) => img.isPrimary) || product.images[0];
          const hasMultipleSizes =
            product.variants.length > 1 &&
            product.variants.some((v) => v.size !== 'One Size');

          return (
            <article
              key={product.id}
              onClick={() => onSelectProduct(product)}
              className="group cursor-pointer flex flex-col"
            >
              {/* Image Container with Smooth Scale */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100 mb-4 border border-black/5">
                {primaryImage && (
                  <Image
                    src={primaryImage.url}
                    alt={primaryImage.alt || product.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                  />
                )}
                {product.isMadeToOrder && (
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#111111] border border-black/5">
                    Made to Order • {product.leadTimeDays}d
                  </span>
                )}
              </div>

              {/* Caption: Title + Monospace Price */}
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-sans font-bold text-sm tracking-wider uppercase text-[#111111] group-hover:text-[#E84A27] transition-colors">
                  {product.title}
                </h3>
                <span className="font-mono text-sm font-medium text-[#111111] whitespace-nowrap">
                  {formatPrice(product.basePriceCents)}
                </span>
              </div>

              {/* Action Hint */}
              <p className="mt-1 font-sans text-xs tracking-wider uppercase text-neutral-500 group-hover:text-[#111111] transition-colors">
                {hasMultipleSizes ? 'SELECT SIZE' : 'QUICK VIEW & ADD'}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
};
