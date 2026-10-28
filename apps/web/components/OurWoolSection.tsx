'use client';

import React from 'react';

export const OurWoolSection: React.FC = () => {
  const woolPrinciples = [
    {
      index: '01',
      title: 'HIGHLAND ETHICS',
      description:
        'Zero harm to alpaca and mountain sheep flocks. Free-range grazing above 3,500 meters stimulates ultra-dense, featherweight thermal crimp naturally adapted to extreme alpine winters.',
    },
    {
      index: '02',
      title: 'BOTANICAL PIGMENTS',
      description:
        'Small-batch vats formulated with mountain madder root, wild indigo, marigold blossoms, and walnut hulls. Zero petro-chemical fixatives or synthetic microplastic shedding.',
    },
    {
      index: '03',
      title: 'GENERATIONAL CRAFT',
      description:
        'Partnering with master women knitting guilds across Himachal, Ladakh, and Cusco. Every garment guarantees direct living-wage compensation and cultural preservation.',
    },
  ];

  return (
    <section
      id="wool"
      className="py-24 sm:py-32 px-6 max-w-7xl mx-auto border-t border-[#E5E5E5] scroll-mt-16"
      aria-label="Our Wool Story"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Column: Eyebrow + Headline */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#E84A27] uppercase mb-4">
              OUR WOOL &amp; PROVENANCE
            </p>
            <h2 className="font-sans font-extrabold text-3xl sm:text-5xl uppercase tracking-tight text-[#111111] leading-[1.08]">
              HAND-KNIT IN THE HIGHLANDS. WORN EVERYWHERE.
            </h2>
            <div className="w-16 h-[1px] bg-[#111111] my-8" />
            <p className="font-sans text-sm text-neutral-600 leading-relaxed max-w-md">
              BUNLO (बुन लो) was founded on a singular conviction: the world needs fewer disposable synthetic garments and more timeless, soul-infused pieces hand-knitted by human hands with pure mountain fiber.
            </p>
          </div>
        </div>

        {/* Right Column: Numbered Hairline Blocks */}
        <div className="lg:col-span-7 flex flex-col divide-y divide-[#E5E5E5]">
          {woolPrinciples.map((principle) => (
            <div key={principle.index} className="py-8 first:pt-0 last:pb-0 group">
              <div className="flex items-baseline gap-4 mb-3">
                <span className="font-mono text-sm sm:text-base font-bold text-[#E84A27]">
                  {principle.index}
                </span>
                <h3 className="font-sans font-bold text-base sm:text-lg uppercase tracking-wider text-[#111111] group-hover:text-[#E84A27] transition-colors">
                  {principle.title}
                </h3>
              </div>
              <p className="font-sans text-xs sm:text-sm text-neutral-600 leading-relaxed pl-8">
                {principle.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
