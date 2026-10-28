import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { INITIAL_PRODUCTS, Product, ProductVariant, Order } from '@bunlo/shared';

class DatabaseService {
  private client: SupabaseClient | null = null;
  private isMockMode: boolean = false;
  private inMemoryProducts: Product[] = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
  private inMemoryOrders: Map<string, Order> = new Map();
  private inMemoryWebhookEvents: Set<string> = new Set();

  constructor() {
    if (env.SUPABASE_URL && env.SUPABASE_URL !== 'https://mock.supabase.co' && !env.SUPABASE_SERVICE_ROLE_KEY.includes('mock')) {
      try {
        this.client = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
          auth: { persistSession: false },
        });
        logger.info('Supabase client initialized with Service Role');
      } catch (err) {
        logger.warn({ err }, 'Failed to initialize live Supabase client, falling back to in-memory mode');
        this.isMockMode = true;
      }
    } else {
      logger.info('Using in-memory repository for local development/testing');
      this.isMockMode = true;
    }
  }

  async getProducts(category?: string, limit: number = 50, offset: number = 0): Promise<Product[]> {
    if (this.isMockMode || !this.client) {
      let filtered = this.inMemoryProducts.filter((p) => p.isActive);
      if (category) {
        filtered = filtered.filter((p) => p.category === category);
      }
      return filtered.slice(offset, offset + limit);
    }

    let query = this.client
      .from('products')
      .select('*, variants:product_variants(*), images:product_images(*)')
      .eq('is_active', true)
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) {
      logger.error({ error }, 'Error fetching products from Supabase');
      throw new Error('Database query failed');
    }
    return data || [];
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    if (this.isMockMode || !this.client) {
      const product = this.inMemoryProducts.find((p) => p.slug === slug && p.isActive);
      return product || null;
    }

    const { data, error } = await this.client
      .from('products')
      .select('*, variants:product_variants(*), images:product_images(*)')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      return null;
    }
    return data;
  }

  async getVariantById(variantId: string): Promise<{ variant: ProductVariant; product: Product } | null> {
    if (this.isMockMode || !this.client) {
      for (const product of this.inMemoryProducts) {
        const variant = product.variants.find((v) => v.id === variantId);
        if (variant) {
          return { variant, product };
        }
      }
      return null;
    }

    const { data, error } = await this.client
      .from('product_variants')
      .select('*, product:products(*)')
      .eq('id', variantId)
      .single();

    if (error || !data) {
      return null;
    }
    return {
      variant: data,
      product: data.product,
    };
  }

  async reserveInventory(variantId: string, quantity: number): Promise<boolean> {
    if (this.isMockMode || !this.client) {
      for (const product of this.inMemoryProducts) {
        const variant = product.variants.find((v) => v.id === variantId);
        if (variant) {
          if (variant.inventoryCount >= quantity) {
            variant.inventoryCount -= quantity;
            return true;
          }
          return false;
        }
      }
      return false;
    }

    // Call atomic Postgres RPC procedure
    const { data, error } = await this.client.rpc('reserve_variant_inventory', {
      p_variant_id: variantId,
      p_quantity: quantity,
    });

    if (error) {
      logger.error({ error }, 'RPC reserve_variant_inventory failed');
      return false;
    }
    return Boolean(data);
  }

  async recordWebhookEvent(eventId: string, eventType: string, payload: any): Promise<boolean> {
    if (this.isMockMode || !this.client) {
      if (this.inMemoryWebhookEvents.has(eventId)) {
        return false; // Already processed (idempotent rejection)
      }
      this.inMemoryWebhookEvents.add(eventId);
      return true;
    }

    const { error } = await this.client
      .from('webhook_events')
      .insert({
        event_id: eventId,
        event_type: eventType,
        payload,
        status: 'processing',
      });

    if (error) {
      // 23505 is PostgreSQL unique constraint violation
      if (error.code === '23505') {
        logger.info(`Webhook event ${eventId} already recorded, skipping.`);
        return false;
      }
      logger.error({ error }, 'Failed to record webhook event');
      throw error;
    }
    return true;
  }

  async createOrder(orderData: Partial<Order>): Promise<Order> {
    const orderNumber = orderData.orderNumber || `BUN-${Date.now().toString().slice(-6)}`;
    const fullOrder: Order = {
      id: crypto.randomUUID(),
      orderNumber,
      customerEmail: orderData.customerEmail || 'customer@bunlo.com',
      shippingAddress: orderData.shippingAddress || {
        fullName: 'BUNLO Patron',
        line1: '123 Artisan Lane',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'US',
      },
      status: 'paid',
      subtotalCents: orderData.subtotalCents || 0,
      shippingCents: orderData.shippingCents || 0,
      taxCents: orderData.taxCents || 0,
      totalCents: orderData.totalCents || 0,
      currency: orderData.currency || 'USD',
      stripeCheckoutSessionId: orderData.stripeCheckoutSessionId,
      stripePaymentIntentId: orderData.stripePaymentIntentId,
      paidAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: orderData.items || [],
    };

    if (this.isMockMode || !this.client) {
      this.inMemoryOrders.set(orderNumber, fullOrder);
      return fullOrder;
    }

    const { data, error } = await this.client
      .from('orders')
      .insert({
        order_number: fullOrder.orderNumber,
        customer_email: fullOrder.customerEmail,
        shipping_address: fullOrder.shippingAddress,
        status: fullOrder.status,
        subtotal_cents: fullOrder.subtotalCents,
        shipping_cents: fullOrder.shippingCents,
        tax_cents: fullOrder.taxCents,
        total_cents: fullOrder.totalCents,
        currency: fullOrder.currency,
        stripe_checkout_session_id: fullOrder.stripeCheckoutSessionId,
        stripe_payment_intent_id: fullOrder.stripePaymentIntentId,
        paid_at: fullOrder.paidAt,
      })
      .select()
      .single();

    if (error) {
      logger.error({ error }, 'Failed to insert order into Supabase');
      throw error;
    }
    return data;
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | null> {
    if (this.isMockMode || !this.client) {
      return this.inMemoryOrders.get(orderNumber) || null;
    }

    const { data, error } = await this.client
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('order_number', orderNumber)
      .single();

    if (error || !data) {
      return null;
    }
    return data;
  }
}

export const db = new DatabaseService();
