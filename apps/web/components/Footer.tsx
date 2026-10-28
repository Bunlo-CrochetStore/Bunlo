'use client';

import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useToast } from '../hooks/useToast';

export const Footer: React.FC = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    setIsSubscribed(true);
    showToast('Subscribed to the Bunlo Dispatch', 'success');
  };

  return (
    <footer id="contact" className="bg-[#FFFFFF] border-t border-[#E5E5E5] pt-20 pb-12 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-6">
        {/* 3-Column Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 pb-20">
          {/* Column 1: Brand & Manifesto */}
          <div className="md:col-span-5 flex flex-col justify-between">
            <div>
              <span className="font-sans font-extrabold text-lg tracking-[0.28em] text-[#111111] uppercase block mb-4">
                B U N L O
              </span>
              <p className="font-sans text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-sm mb-6">
                Direct-to-consumer artisanal knitwear and crochet accessories hand-loomed in the Himalayas and the Andes. Woven with patience, worn for lifetimes.
              </p>
            </div>

            {/* Newsletter Dispatch */}
            <form onSubmit={handleSubscribe} className="max-w-sm">
              <label htmlFor="footer-email" className="block font-mono text-xs uppercase tracking-wider text-neutral-500 mb-2">
                JOIN THE GUILD DISPATCH
              </label>
              <div className="flex border border-[#111111]">
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="enter your email"
                  disabled={isSubscribed}
                  className="flex-1 px-3.5 py-2.5 text-xs font-mono outline-none bg-transparent placeholder:text-neutral-400 disabled:opacity-50"
                  required
                />
                <button
                  type="submit"
                  disabled={isSubscribed}
                  className="px-4 bg-[#111111] text-white hover:bg-[#E84A27] transition-colors flex items-center justify-center disabled:bg-neutral-400"
                  aria-label="Subscribe to newsletter"
                >
                  {isSubscribed ? <Check className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </form>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="md:col-span-3 space-y-4">
            <p className="font-mono text-xs text-[#E84A27] uppercase tracking-[0.25em]">
              EXPLORE
            </p>
            <ul className="space-y-3 font-sans text-xs uppercase tracking-wider text-neutral-700">
              <li>
                <a href="#shop" className="hover:text-[#E84A27] transition-colors">
                  The Collection
                </a>
              </li>
              <li>
                <a href="#wool" className="hover:text-[#E84A27] transition-colors">
                  Our Wool &amp; Flocks
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#E84A27] transition-colors">
                  Artisan Guilds
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#E84A27] transition-colors">
                  Care &amp; Repair Archive
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Direct Channels */}
          <div className="md:col-span-4 space-y-4">
            <p className="font-mono text-xs text-[#E84A27] uppercase tracking-[0.25em]">
              CONTACT &amp; ATELIERS
            </p>
            <div className="space-y-3 font-mono text-xs text-neutral-600">
              <p>
                <span className="text-[#111111] font-semibold">STUDIO:</span> Shimla, Himachal Pradesh &amp; Cusco, Peru
              </p>
              <p>
                <span className="text-[#111111] font-semibold">INQUIRIES:</span>{' '}
                <a href="mailto:hello@bunlo.com" className="text-[#111111] underline hover:text-[#E84A27]">
                  hello@bunlo.com
                </a>
              </p>
              <p>
                <span className="text-[#111111] font-semibold">WHOLESALE:</span>{' '}
                <a href="mailto:guild@bunlo.com" className="text-[#111111] underline hover:text-[#E84A27]">
                  guild@bunlo.com
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Giant Cropped Light-Gray Watermark */}
        <div className="relative border-t border-[#E5E5E5] pt-4 select-none overflow-hidden pointer-events-none">
          <div className="font-sans font-black text-[18vw] sm:text-[21vw] leading-none text-[#F4F4F4] text-center tracking-[0.14em] uppercase -mb-8 sm:-mb-14">
            BUNLO
          </div>
        </div>

        {/* Bottom Legal & Ethics Bar */}
        <div className="pt-6 border-t border-[#E5E5E5] flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-neutral-500 gap-4">
          <div>&copy; 2026 BUNLO CRAFT STUDIOS. ALL RIGHTS RESERVED.</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[#111111] transition-colors">
              PRIVACY POLICY
            </a>
            <a href="#" className="hover:text-[#111111] transition-colors">
              TERMS OF SERVICE
            </a>
            <a href="#" className="hover:text-[#111111] transition-colors">
              ETHICS &amp; WAGE DISCLOSURE
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
