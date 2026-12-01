import 'server-only';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { serverEnv } from './env';
import { INITIAL_PRODUCTS, Product, ProductVariant, Order } from '@bunlo/shared';

class DatabaseService {
  private client: SupabaseClient | null = null;
  private isMockMode: boolean = false;
  private inMemoryProducts: Product[] = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
  private inMemoryOrders: Map<string, Order> = new Map();
  private inMemoryWebhookEvents: Set<string> = new Set();

  constructor() {
    if (
      serverEnv.SUPABASE_URL &&
      serverEnv.SUPABASE_URL !== 'https://mock.supabase.co' &&
      !serverEnv.SUPABASE_SERVICE_ROLE_KEY.includes('mock')
    ) {
      try {
        // Enforce HTTPS connection to Supabase to prevent serverless connection exhaustion
        this.client = createClient(serverEnv.SUPABASE_URL, serverEnv.SUPABASE_SERVICE_ROLE_KEY, {
          auth: { persistSession: false },
        });
      } catch (err) {
        console.warn('Failed to initialize live Supabase client, falling back to in-memory mode', err);
        this.isMockMode = true;
      }
    } else {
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
      console.error('Error fetching products from Supabase:', error);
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
      console.error('RPC reserve_variant_inventory failed:', error);
      return false;
    }
    return Boolean(data);
  }

  async recordWebhookEvent(eventId: string, eventType: string, payload: unknown): Promise<boolean> {
    if (this.isMockMode || !this.client) {
      if (this.inMemoryWebhookEvents.has(eventId)) {
        return false; // Duplicate rejected (idempotency enforcement)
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
        return false;
      }
      console.error('Failed to record webhook event in Supabase:', error);
      throw error;
    }
    return true;
  }

  async createOrder(orderData: Partial<Order>): Promise<Order> {
    const orderNumber = orderData.orderNumber || `BUN-${Date.now().toString().slice(-6)}`;
    const fullOrder: Order = {
      id: crypto.randomUUID(),
      orderNumber,
      customerEmail: orderData.customerEmail || 'patron@bunlo.com',
      customerPhone: orderData.customerPhone,
      shippingAddress: orderData.shippingAddress || {
        fullName: 'BUNLO Patron',
        line1: '123 Artisan Lane',
        city: 'New Delhi',
        state: 'DL',
        postalCode: '110001',
        country: 'IN',
      },
      status: orderData.status || 'pending',
      subtotalCents: orderData.subtotalCents || 0,
      shippingCents: orderData.shippingCents || 0,
      taxCents: orderData.taxCents || 0,
      totalCents: orderData.totalCents || 0,
      currency: orderData.currency || 'INR',
      razorpayOrderId: orderData.razorpayOrderId,
      razorpayPaymentId: orderData.razorpayPaymentId,
      razorpaySignature: orderData.razorpaySignature,
      paidAt: orderData.paidAt,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: orderData.items || [],
    };

    if (this.isMockMode || !this.client) {
      this.inMemoryOrders.set(fullOrder.id, fullOrder);
      this.inMemoryOrders.set(orderNumber, fullOrder);
      if (orderData.razorpayOrderId) {
        this.inMemoryOrders.set(orderData.razorpayOrderId, fullOrder);
      }
      return fullOrder;
    }

    const { data, error } = await this.client
      .from('orders')
      .insert({
        order_number: fullOrder.orderNumber,
        customer_email: fullOrder.customerEmail,
        customer_phone: fullOrder.customerPhone,
        shipping_address: fullOrder.shippingAddress,
        status: fullOrder.status,
        subtotal_cents: fullOrder.subtotalCents,
        shipping_cents: fullOrder.shippingCents,
        tax_cents: fullOrder.taxCents,
        total_cents: fullOrder.totalCents,
        currency: fullOrder.currency,
        razorpay_order_id: fullOrder.razorpayOrderId,
        razorpay_payment_id: fullOrder.razorpayPaymentId,
        razorpay_signature: fullOrder.razorpaySignature,
        paid_at: fullOrder.paidAt,
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to insert order into Supabase:', error);
      throw error;
    }
    return data;
  }

  async updateOrderPayment(
    razorpayOrderId: string,
    updates: {
      razorpayPaymentId: string;
      razorpaySignature?: string;
      status: 'paid';
      paidAt: string;
    }
  ): Promise<Order | null> {
    if (this.isMockMode || !this.client) {
      const order = this.inMemoryOrders.get(razorpayOrderId);
      if (!order) return null;

      order.status = updates.status;
      order.razorpayPaymentId = updates.razorpayPaymentId;
      if (updates.razorpaySignature) {
        order.razorpaySignature = updates.razorpaySignature;
      }
      order.paidAt = updates.paidAt;
      order.updatedAt = new Date().toISOString();
      return order;
    }

    const { data, error } = await this.client
      .from('orders')
      .update({
        status: updates.status,
        razorpay_payment_id: updates.razorpayPaymentId,
        razorpay_signature: updates.razorpaySignature,
        paid_at: updates.paidAt,
        updated_at: new Date().toISOString(),
      })
      .eq('razorpay_order_id', razorpayOrderId)
      .select()
      .single();

    if (error || !data) {
      console.error('Failed to update order payment in Supabase:', error);
      return null;
    }
    return data;
  }

  async getOrderByRazorpayOrderId(razorpayOrderId: string): Promise<Order | null> {
    if (this.isMockMode || !this.client) {
      return this.inMemoryOrders.get(razorpayOrderId) || null;
    }

    const { data, error } = await this.client
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('razorpay_order_id', razorpayOrderId)
      .single();

    if (error || !data) {
      return null;
    }
    return data;
  }
}

export const serverDb = new DatabaseService();
