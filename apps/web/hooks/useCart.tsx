'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Product, ProductVariant, CartLineItem } from '@bunlo/shared';
import { useToast } from './useToast';

interface CartContextType {
  items: CartLineItem[];
  totalItemsCount: number;
  subtotalCents: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  isBagBouncing: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'bunlo_cart_v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBagBouncing, setIsBagBouncing] = useState(false);
  const { showToast } = useToast();

  // Load from localStorage on client mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Could not read cart from localStorage', e);
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Could not write cart to localStorage', e);
    }
  }, [items]);

  const triggerBagBounce = useCallback(() => {
    setIsBagBouncing(true);
    setTimeout(() => setIsBagBouncing(false), 300);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback(
    (product: Product, variant: ProductVariant, quantity: number = 1) => {
      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.variantId === variant.id);
        const unitPrice = product.basePriceCents + variant.priceAdjustmentCents;
        const imageUrl = product.images.length > 0 ? product.images[0].url : '';

        if (existingIndex > -1) {
          const updated = [...prev];
          const newQty = Math.min(updated[existingIndex].quantity + quantity, 10);
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: newQty,
          };
          return updated;
        }

        const newItem: CartLineItem = {
          id: crypto.randomUUID(),
          variantId: variant.id,
          productId: product.id,
          productSlug: product.slug,
          productTitle: product.title,
          variantTitle: variant.title,
          size: variant.size,
          color: variant.color,
          unitPriceCents: unitPrice,
          quantity: Math.min(quantity, 10),
          imageUrl,
          maxStock: variant.inventoryCount,
          isMadeToOrder: product.isMadeToOrder,
        };
        return [...prev, newItem];
      });

      triggerBagBounce();
      showToast('Added to cart', `${product.title} (${variant.title})`);
    },
    [triggerBagBounce, showToast]
  );

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.variantId !== variantId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.variantId === variantId ? { ...item, quantity: Math.min(quantity, 10) } : item))
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalCents = items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItemsCount,
        subtotalCents,
        isCartOpen,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        isBagBouncing,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
