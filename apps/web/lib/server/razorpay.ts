import 'server-only';
import Razorpay from 'razorpay';
import crypto from 'node:crypto';
import { serverEnv } from './env';

class RazorpayService {
  private razorpay: Razorpay | null = null;
  private isMockMode: boolean = false;

  constructor() {
    if (
      serverEnv.RAZORPAY_KEY_ID &&
      !serverEnv.RAZORPAY_KEY_ID.includes('mock') &&
      serverEnv.RAZORPAY_KEY_SECRET &&
      !serverEnv.RAZORPAY_KEY_SECRET.includes('mock')
    ) {
      try {
        this.razorpay = new Razorpay({
          key_id: serverEnv.RAZORPAY_KEY_ID,
          key_secret: serverEnv.RAZORPAY_KEY_SECRET,
        });
      } catch (err) {
        console.warn('Failed to initialize Razorpay SDK, defaulting to mock mode', err);
        this.isMockMode = true;
      }
    } else {
      this.isMockMode = true;
    }
  }

  async createOrder(params: {
    amountPaise: number;
    currency?: string;
    receipt: string;
    notes?: Record<string, string>;
  }): Promise<{ id: string; amount: number; currency: string }> {
    if (this.isMockMode || !this.razorpay) {
      const mockOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
      return {
        id: mockOrderId,
        amount: params.amountPaise,
        currency: params.currency || 'INR',
      };
    }

    const order = await this.razorpay.orders.create({
      amount: params.amountPaise,
      currency: params.currency || 'INR',
      receipt: params.receipt,
      notes: params.notes,
    });

    return {
      id: order.id,
      amount: Number(order.amount),
      currency: order.currency,
    };
  }

  /**
   * Verifies client payment signature:
   * HMAC-SHA256(order_id + "|" + payment_id, secret)
   * Enforces constant-time comparison via crypto.timingSafeEqual to prevent timing attacks.
   */
  verifyPaymentSignature(params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): boolean {
    const payload = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', serverEnv.RAZORPAY_KEY_SECRET)
      .update(payload)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const receivedBuffer = Buffer.from(params.razorpaySignature, 'utf8');

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  }

  /**
   * Verifies incoming webhook signature:
   * HMAC-SHA256(rawBody, webhookSecret)
   * Enforces constant-time comparison via crypto.timingSafeEqual.
   */
  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const expectedSignature = crypto
      .createHmac('sha256', serverEnv.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const receivedBuffer = Buffer.from(signature, 'utf8');

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  }
}

export const serverRazorpay = new RazorpayService();
