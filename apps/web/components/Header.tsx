'use client';

import React from 'react';
import { ShoppingBag, Menu } from 'lucide-react';
import { useCart } from '../hooks/useCart';

interface HeaderProps {
  onOpenNav: () => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenNav, onOpenCart }) => {
  const { totalItemsCount, isBagBouncing } = useCart();

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white/90 backdrop-blur-md border-b border-[#E5E5E5] z-40 transition-all">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        {/* Brand Wordmark */}
        <a
          href="#"
          className="font-sans font-bold text-sm tracking-[0.28em] text-[#111111] uppercase transition-opacity hover:opacity-75"
          aria-label="BUNLO Home"
        >
          B U N L O
        </a>

        {/* Actions */}
        <div className="flex items-center gap-5">
          {/* Cart Icon with Live Badge */}
          <button
            type="button"
            onClick={onOpenCart}
            className={`relative p-2 text-[#111111] hover:opacity-70 transition-transform ${
              isBagBouncing ? 'scale-110' : 'scale-100'
            }`}
            aria-label={`Shopping bag containing ${totalItemsCount} items`}
          >
            <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
            {totalItemsCount > 0 && (
              <span
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#E84A27] text-white font-mono text-[10px] font-semibold flex items-center justify-center rounded-full shadow-sm animate-pulse"
                aria-live="polite"
              >
                {totalItemsCount}
              </span>
            )}
          </button>

          {/* Navigation Hamburger */}
          <button
            type="button"
            onClick={onOpenNav}
            className="p-2 text-[#111111] hover:bg-neutral-100 rounded-full transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>
      </div>
    </header>
  );
};
