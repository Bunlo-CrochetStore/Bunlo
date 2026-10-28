import Stripe from 'stripe';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { db } from './supabase.js';

class StripeService {
  private stripe: Stripe | null = null;
  private isMockMode: boolean = false;

  constructor() {
    if (env.STRIPE_SECRET_KEY && !env.STRIPE_SECRET_KEY.includes('mock') && env.STRIPE_SECRET_KEY.startsWith('sk_')) {
      this.stripe = new Stripe(env.STRIPE_SECRET_KEY, {
        apiVersion: '2024-06-20',
      });
      logger.info('Stripe SDK initialized');
    } else {
      logger.info('Using mock Stripe service for local development/testing');
      this.isMockMode = true;
    }
  }

  async createCheckoutSession(params: {
    items: Array<{ variantId: string; quantity: number }>;
    customerEmail?: string;
    successUrl: string;
    cancelUrl: string;
  }): Promise<{ sessionId: string; checkoutUrl: string }> {
    // 1. CANONICAL PRICE LOOKUP & INVENTORY CHECK (ZERO CLIENT TRUST)
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    const orderMetadataItems: Array<{ variantId: string; quantity: number; title: string; priceCents: number }> = [];

    for (const item of params.items) {
      const match = await db.getVariantById(item.variantId);
      if (!match) {
        throw new Error(`Product variant with ID ${item.variantId} was not found.`);
      }

      const { variant, product } = match;

      if (!product.isActive || !variant.isAvailable) {
        throw new Error(`Product ${product.title} is currently unavailable.`);
      }

      if (variant.inventoryCount < item.quantity && !product.isMadeToOrder) {
        throw new Error(`Insufficient stock for ${product.title} (${variant.title}). Available: ${variant.inventoryCount}`);
      }

      const unitPriceCents = product.basePriceCents + variant.priceAdjustmentCents;

      lineItems.push({
        price_data: {
          currency: 'usd',
          unit_amount: unitPriceCents,
          product_data: {
            name: `${product.title} — ${variant.title}`,
            description: `${product.subtitle} (${product.fiberComposition})`,
            images: product.images.length > 0 ? [product.images[0].url] : undefined,
          },
        },
        quantity: item.quantity,
      });

      orderMetadataItems.push({
        variantId: variant.id,
        quantity: item.quantity,
        title: `${product.title} (${variant.title})`,
        priceCents: unitPriceCents,
      });
    }

    if (this.isMockMode || !this.stripe) {
      const mockSessionId = `cs_test_${crypto.randomUUID().replace(/-/g, '')}`;
      const mockCheckoutUrl = `${params.successUrl}?session_id=${mockSessionId}&mock=true`;
      return {
        sessionId: mockSessionId,
        checkoutUrl: mockCheckoutUrl,
      };
    }

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: lineItems,
      customer_email: params.customerEmail,
      shipping_address_collection: {
        allowed_countries: ['US', 'CA', 'GB', 'AU', 'IN', 'DE', 'FR', 'JP'],
      },
      metadata: {
        itemsJson: JSON.stringify(orderMetadataItems),
      },
      success_url: `${params.successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: params.cancelUrl,
    });

    if (!session.url) {
      throw new Error('Failed to generate Stripe Checkout URL.');
    }

    return {
      sessionId: session.id,
      checkoutUrl: session.url,
    };
  }

  constructWebhookEvent(rawBody: Buffer, signature: string): Stripe.Event {
    if (this.isMockMode || !this.stripe) {
      // In mock/test mode, verify mock signature or parse payload
      if (signature !== 'mock_valid_signature' && !signature.startsWith('t=')) {
        throw new Error('Invalid mock signature');
      }
      return JSON.parse(rawBody.toString('utf-8')) as Stripe.Event;
    }

    return this.stripe.webhooks.constructEvent(
      rawBody,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );
  }
}

export const stripeService = new StripeService();
