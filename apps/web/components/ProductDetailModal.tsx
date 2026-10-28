'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { ArrowLeft, Minus, Plus, X } from 'lucide-react';
import { Product, ProductVariant } from '@bunlo/shared';
import { useCart } from '../hooks/useCart';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenCart?: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onOpenCart,
}) => {
  const { addItem } = useCart();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Sync state when product opens
  useEffect(() => {
    if (product && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
      setSelectedImageIndex(0);
      setQuantity(1);
    }
  }, [product]);

  // Lock body scroll and ESC listener
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const currentPriceCents = selectedVariant
    ? product.basePriceCents + selectedVariant.priceAdjustmentCents
    : product.basePriceCents;

  const formatPrice = (cents: number) => {
    const dollars = cents / 100;
    return dollars % 1 === 0 ? `$${dollars}` : `$${dollars.toFixed(2)}`;
  };

  const handleAddToCart = () => {
    if (!selectedVariant) return;

    addItem(product, selectedVariant, quantity);
    if (onOpenCart) {
      // Optional slight delay before showing drawer or let user stay on screen
    }
  };

  const activeImage = product.images[selectedImageIndex] || product.images[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 md:p-10 animate-fade-in"
    >
      <div className="bg-[#FFFFFF] w-full max-w-5xl rounded-none shadow-2xl relative max-h-[92vh] overflow-y-auto flex flex-col">
        {/* Navigation Bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="group flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-[#111111] hover:text-[#E84A27] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            BACK TO SHOP
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F2F2F2] flex items-center justify-center text-[#111111] hover:bg-neutral-200 transition-colors"
            aria-label="Close product view"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content: Two-Column Split */}
        <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14">
          {/* Left Column: Image Gallery */}
          <div className="flex flex-col gap-4">
            <div className="relative aspect-[4/5] w-full bg-neutral-100 overflow-hidden border border-black/5">
              {activeImage && (
                <Image
                  src={activeImage.url}
                  alt={activeImage.alt || product.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
              )}
            </div>

            {/* Thumbnail switcher if multiple images */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-16 h-20 flex-shrink-0 border-2 overflow-hidden ${
                      selectedImageIndex === idx
                        ? 'border-[#111111]'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    } transition-all`}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Editorial & Purchase Config */}
          <div className="flex flex-col justify-between">
            <div className="flex flex-col gap-6">
              <div>
                <p className="font-mono text-xs text-[#E84A27] tracking-widest uppercase mb-1">
                  {product.category}
                </p>
                <h1
                  id="pdp-title"
                  className="font-sans font-extrabold text-2xl sm:text-3xl md:text-4xl uppercase tracking-tight text-[#111111] leading-tight"
                >
                  {product.title}
                </h1>
                <p className="mt-2 font-mono text-xl sm:text-2xl font-medium text-[#111111]">
                  {formatPrice(currentPriceCents)}
                </p>
              </div>

              <div className="w-12 h-[1px] bg-[#E5E5E5]" />

              <p className="font-sans text-sm text-neutral-600 leading-relaxed">
                {product.description}
              </p>

              {/* Craft & Provenance Specs */}
              <div className="bg-[#F9F9F9] p-4 border border-[#E5E5E5] space-y-2 text-xs font-mono text-neutral-600">
                <div className="flex justify-between">
                  <span>FIBER:</span>
                  <span className="text-[#111111] font-medium">{product.fiberComposition}</span>
                </div>
                <div className="flex justify-between">
                  <span>ORIGIN:</span>
                  <span className="text-[#111111] font-medium">{product.originRegion}</span>
                </div>
                <div className="flex justify-between">
                  <span>ARTISAN GUILD:</span>
                  <span className="text-[#111111] font-medium">{product.artisanGroup}</span>
                </div>
                <div className="flex justify-between">
                  <span>STATUS:</span>
                  <span className="text-[#E84A27] font-medium">
                    {product.isMadeToOrder
                      ? `Made to Order (${product.leadTimeDays} days)`
                      : 'Ready to Ship'}
                  </span>
                </div>
              </div>

              {/* Size Selector */}
              {product.variants.length > 0 &&
                product.variants.some((v) => v.size !== 'One Size') && (
                  <div className="space-y-3">
                    <label className="block text-xs font-mono tracking-wider uppercase text-neutral-700">
                      SELECT SIZE
                    </label>
                    <div className="flex flex-wrap gap-2.5">
                      {product.variants.map((variant) => {
                        const isSelected = selectedVariant?.id === variant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => setSelectedVariant(variant)}
                            className={`min-w-[48px] h-11 px-4 text-xs font-mono font-semibold uppercase tracking-wider transition-all ${
                              isSelected
                                ? 'bg-[#111111] text-white border border-[#111111]'
                                : 'bg-white text-[#111111] border border-[#E5E5E5] hover:border-black'
                            }`}
                          >
                            {variant.size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Quantity Stepper */}
              <div className="space-y-2">
                <label className="block text-xs font-mono tracking-wider uppercase text-neutral-700">
                  QUANTITY
                </label>
                <div className="inline-flex items-center border border-[#111111] h-11">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="w-10 h-full flex items-center justify-center hover:bg-neutral-100 disabled:opacity-30 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-12 text-center font-mono text-sm font-semibold select-none">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    disabled={quantity >= 10}
                    className="w-10 h-full flex items-center justify-center hover:bg-neutral-100 disabled:opacity-30 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="pt-8 mt-8 border-t border-[#E5E5E5]">
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full py-4 bg-[#111111] text-white rounded-full font-sans font-bold text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 active:scale-[0.99] transition-all"
              >
                ADD TO CART • {formatPrice(currentPriceCents * quantity)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
