'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface NavigationOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NavigationOverlay: React.FC<NavigationOverlayProps> = ({ isOpen, onClose }) => {
  // ESC key and scroll lock handler
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navLinks = [
    { index: '01', label: 'SHOP', href: '#shop' },
    { index: '02', label: 'OUR WOOL', href: '#wool' },
    { index: '03', label: 'CONTACT', href: '#contact' },
  ];

  const handleLinkClick = (href: string) => {
    onClose();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site Navigation"
      className="fixed inset-0 bg-[#FFFFFF] z-50 flex flex-col justify-between p-8 md:p-14 animate-fade-in"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <span className="font-sans font-bold text-sm tracking-[0.28em] text-[#111111] uppercase select-none">
          B U N L O
        </span>
        <button
          type="button"
          onClick={onClose}
          className="w-11 h-11 rounded-full bg-[#F2F2F2] hover:bg-neutral-200 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
          aria-label="Close menu"
        >
          <X className="w-5 h-5 text-[#111111]" />
        </button>
      </div>

      {/* Main Navigation Links (Lower-Left Stacked) */}
      <nav className="my-auto max-w-xl">
        <ul className="flex flex-col gap-6 md:gap-8">
          {navLinks.map((link) => (
            <li key={link.index}>
              <a
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className="group flex items-baseline gap-4 text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-[#111111] hover:text-[#E84A27] transition-colors"
              >
                <span className="font-mono text-sm sm:text-lg md:text-xl text-[#E84A27] font-normal tracking-normal group-hover:translate-x-1 transition-transform">
                  {link.index}
                </span>
                <span className="font-sans uppercase font-bold tracking-wider">
                  {link.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Editorial Meta */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-8 border-t border-[#E5E5E5] text-xs font-mono text-neutral-500 gap-4">
        <div>HIMALAYAN &amp; ANDEAN HANDMADE KNITWEAR</div>
        <div className="flex gap-6">
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#111111] transition-colors">
            INSTAGRAM
          </a>
          <a href="mailto:hello@bunlo.com" className="hover:text-[#111111] transition-colors">
            HELLO@BUNLO.COM
          </a>
        </div>
      </div>
    </div>
  );
};
