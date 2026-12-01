'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { X, Minus, Plus, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import { CartLineItem } from '@bunlo/shared';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as any).Razorpay) return resolve(true);

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { items, totalItemsCount, subtotalCents, updateQuantity, removeItem, clearCart } = useCart();
  const { showToast } = useToast();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Lock body scroll & handle ESC key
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

  const formatPrice = (cents: number) => {
    const dollars = cents / 100;
    return dollars % 1 === 0 ? `$${dollars}` : `$${dollars.toFixed(2)}`;
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;

    setIsCheckingOut(true);
    try {
      // 1. Dynamically mount Razorpay Checkout SDK
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        throw new Error('Failed to load secure Razorpay gateway. Please check your network connection.');
      }

      // 2. Initiate order creation on Next.js backend (canonical pricing & atomic stock reservation)
      const response = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items.map((item: CartLineItem) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to initiate checkout order');
      }

      const { data } = await response.json();
      if (!data || !data.razorpayOrderId) {
        throw new Error('Invalid order response received from server');
      }

      // 3. Launch Razorpay Standard Checkout modal
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'BUNLO (बुन लो)',
        description: 'Artisanal Handmade Knitwear & Wool Accessories',
        order_id: data.razorpayOrderId,
        theme: {
          color: '#E84A27',
        },
        modal: {
          ondismiss: () => {
            setIsCheckingOut(false);
          },
        },
        handler: async (paymentResponse: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            // 4. Synchronous HMAC verification against server
            const verifyRes = await fetch('/api/checkout/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });

            if (!verifyRes.ok) {
              const err = await verifyRes.json().catch(() => ({}));
              throw new Error(err.error || 'Payment verification failed');
            }

            const verifyData = await verifyRes.json();
            clearCart();
            onClose();
            showToast(
              'Order Confirmed',
              `Payment verified! Order #${verifyData.data?.orderNumber || data.orderNumber} is being prepared by our knitters.`
            );
          } catch (verifyErr: unknown) {
            const msg = verifyErr instanceof Error ? verifyErr.message : 'Verification failed';
            showToast('Verification Notice', msg);
          } finally {
            setIsCheckingOut(false);
          }
        },
      };

      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.open();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Checkout unavailable';
      showToast('Checkout notice', message);
      setIsCheckingOut(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart Drawer"
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* Backdrop Scrim */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#111111]/35 backdrop-blur-[2px] transition-opacity animate-fade-in"
      />

      {/* Slide-out Drawer Panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-[420px] bg-[#FFFFFF] shadow-2xl flex flex-col justify-between border-l border-[#E5E5E5]">
          {/* Drawer Header */}
          <div className="p-6 border-b border-[#E5E5E5] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-sans font-bold text-sm tracking-[0.2em] uppercase text-[#111111]">
                YOUR CART
              </h2>
              <span className="font-mono text-xs text-[#E84A27] bg-[#E84A27]/10 px-2 py-0.5 rounded-full font-semibold">
                {totalItemsCount}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#F2F2F2] hover:bg-neutral-200 flex items-center justify-center transition-colors"
              aria-label="Close cart drawer"
            >
              <X className="w-4 h-4 text-[#111111]" />
            </button>
          </div>

          {/* Drawer Body */}
          {items.length === 0 ? (
            /* Empty State */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#F9F9F9] flex items-center justify-center mb-5 text-neutral-400">
                <ShoppingBag className="w-7 h-7 stroke-[1.2]" />
              </div>
              <h3 className="font-sans font-bold text-sm tracking-wider uppercase text-[#111111] mb-2">
                YOUR CART IS EMPTY
              </h3>
              <p className="font-sans text-xs text-neutral-500 mb-8 max-w-xs leading-relaxed">
                Add something colorful to it. Each piece is hand-knitted by Himalayan &amp; Andean artisans.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  const shopEl = document.querySelector('#shop');
                  if (shopEl) shopEl.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#111111] text-xs font-sans font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
              >
                EXPLORE COLLECTION
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            /* Populated Items List */
            <div className="flex-1 overflow-y-auto p-6 divide-y divide-[#E5E5E5]">
              {items.map((item: CartLineItem) => (
                <div key={item.id} className="py-5 first:pt-0 last:pb-0 flex gap-4">
                  {/* Thumbnail */}
                  <div className="relative w-16 h-20 bg-neutral-100 flex-shrink-0 border border-black/5 overflow-hidden">
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.productTitle}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>

                  {/* Item Specs & Stepper */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-[#111111] line-clamp-1">
                          {item.productTitle}
                        </h4>
                        <span className="font-mono text-xs font-semibold text-[#111111]">
                          {formatPrice(item.unitPriceCents * item.quantity)}
                        </span>
                      </div>
                      <p className="font-mono text-[11px] text-neutral-500 mt-1 uppercase">
                        SIZE: {item.size} • {item.color}
                      </p>
                      {item.isMadeToOrder && (
                        <p className="font-mono text-[10px] text-[#E84A27] mt-0.5">
                          Made to order • artisanal lead
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      {/* Stepper */}
                      <div className="inline-flex items-center border border-[#E5E5E5] h-7">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="w-7 h-full flex items-center justify-center hover:bg-neutral-100 text-neutral-600 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="w-7 h-full flex items-center justify-center hover:bg-neutral-100 text-neutral-600 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="font-mono text-[11px] text-neutral-400 hover:text-[#E84A27] uppercase tracking-wider transition-colors"
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sticky Drawer Footer */}
          {items.length > 0 && (
            <div className="p-6 border-t border-[#E5E5E5] bg-[#F9F9F9] space-y-4">
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-neutral-500">
                  <span>SUBTOTAL</span>
                  <span>{formatPrice(subtotalCents)}</span>
                </div>
                <div className="flex justify-between text-neutral-500">
                  <span>SHIPPING</span>
                  <span className="text-[#111111]">FREE WORLDWIDE</span>
                </div>
                <div className="w-full h-[1px] bg-[#E5E5E5] my-2" />
                <div className="flex justify-between font-sans font-bold text-sm text-[#111111] tracking-wider uppercase">
                  <span>TOTAL</span>
                  <span className="font-mono">{formatPrice(subtotalCents)}</span>
                </div>
              </div>

              <p className="font-mono text-[10px] text-neutral-400 text-center">
                Secure 256-bit encrypted checkout powered by Razorpay.
              </p>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full py-4 bg-[#111111] text-white rounded-full font-sans font-bold text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    CONNECTING TO RAZORPAY...
                  </>
                ) : (
                  'CHECKOUT WITH RAZORPAY'
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
