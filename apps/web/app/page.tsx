'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { INITIAL_PRODUCTS, Product } from '@bunlo/shared';
import { Header } from '../components/Header';
import { HeroRadialDispersion } from '../components/HeroRadialDispersion';
import { CollectionGrid } from '../components/CollectionGrid';
import { OurWoolSection } from '../components/OurWoolSection';
import { Footer } from '../components/Footer';
import { NavigationOverlay } from '../components/NavigationOverlay';
import { CartDrawer } from '../components/CartDrawer';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { useToast } from '../hooks/useToast';
import { useCart } from '../hooks/useCart';

function CheckoutFeedbackWatcher() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { clearCart } = useCart();

  useEffect(() => {
    const checkoutStatus = searchParams.get('checkout');
    if (checkoutStatus === 'success') {
      clearCart();
      showToast('Thank you for your order! Receipt sent via email.', 'success');
    } else if (checkoutStatus === 'cancelled') {
      showToast('Checkout session cancelled.', 'info');
    }
  }, [searchParams, showToast, clearCart]);

  return null;
}

export default function HomePage() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [products] = useState<Product[]>(INITIAL_PRODUCTS);

  return (
    <main className="min-h-screen bg-[#FFFFFF] relative selection:bg-[#E84A27] selection:text-white">
      {/* Suspended search param listener for checkout return notifications */}
      <Suspense fallback={null}>
        <CheckoutFeedbackWatcher />
      </Suspense>

      {/* Fixed Minimal Header */}
      <Header
        onOpenNav={() => setIsNavOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Signature Scroll-Driven Radial Blur Dispersion Hero (215vh) */}
      <HeroRadialDispersion
        onShopClick={() => {
          const shopEl = document.querySelector('#shop');
          if (shopEl) shopEl.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* The Collection Editorial Grid (#shop) */}
      <CollectionGrid
        products={products}
        onSelectProduct={(product) => setSelectedProduct(product)}
      />

      {/* Our Wool & Highland Provenance Section (#wool) */}
      <OurWoolSection />

      {/* Footer with Edge-to-Edge Watermark (#contact) */}
      <Footer />

      {/* Full-Screen Navigation Overlay (☰) */}
      <NavigationOverlay
        isOpen={isNavOpen}
        onClose={() => setIsNavOpen(false)}
      />

      {/* Slide-out Right Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

      {/* Two-Column Dedicated Product Detail Modal / View */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onOpenCart={() => setIsCartOpen(true)}
      />
    </main>
  );
}
