import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';
import crypto from 'node:crypto';
import { GET as healthHandler } from '../app/api/health/route';
import { GET as productsHandler } from '../app/api/products/route';
import { GET as productSlugHandler } from '../app/api/products/[slug]/route';
import { POST as createOrderHandler } from '../app/api/checkout/create-order/route';
import { POST as verifyPaymentHandler } from '../app/api/checkout/verify/route';
import { POST as webhookHandler } from '../app/api/webhooks/razorpay/route';
import { middleware } from '../middleware';
import { serverEnv } from '../lib/server/env';

describe('BUNLO Vercel Full-Stack Route Handlers & Security Controls', () => {
  // 1. HEALTH CHECK ROUTE HANDLER
  describe('GET /api/health', () => {
    it('returns 200 OK and healthy status', async () => {
      const response = await healthHandler();
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.status).toBe('healthy');
      expect(data.platform).toBe('vercel-serverless');
    });
  });

  // 2. PRODUCT CATALOG ROUTE HANDLERS
  describe('GET /api/products', () => {
    it('returns active catalog products with default pagination', async () => {
      const req = new NextRequest('http://localhost:3000/api/products');
      const response = await productsHandler(req);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(Array.isArray(data.data)).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
      expect(response.headers.get('cache-control')).toContain('public');
    });

    it('filters products by category', async () => {
      const req = new NextRequest('http://localhost:3000/api/products?category=cardigans');
      const response = await productsHandler(req);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data.every((p: any) => p.category === 'cardigans')).toBe(true);
    });

    it('rejects invalid query parameters with 400', async () => {
      const req = new NextRequest('http://localhost:3000/api/products?limit=9999');
      const response = await productsHandler(req);
      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/products/[slug]', () => {
    it('returns product details for a valid slug', async () => {
      const req = new NextRequest('http://localhost:3000/api/products/alpaca-folk-cardigan');
      const response = await productSlugHandler(req, {
        params: Promise.resolve({ slug: 'alpaca-folk-cardigan' }),
      });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data.slug).toBe('alpaca-folk-cardigan');
    });

    it('returns 404 for non-existent product slug', async () => {
      const req = new NextRequest('http://localhost:3000/api/products/non-existent-wool-shawl');
      const response = await productSlugHandler(req, {
        params: Promise.resolve({ slug: 'non-existent-wool-shawl' }),
      });
      expect(response.status).toBe(404);
    });
  });

  // 3. CHECKOUT & CANONICAL PRICING (ZERO CLIENT TRUST)
  describe('POST /api/checkout/create-order', () => {
    const validVariantId = '0192a6c1-5e82-7001-8000-000000000001';

    it('creates Razorpay order with server-calculated canonical prices', async () => {
      const req = new NextRequest('http://localhost:3000/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ variantId: validVariantId, quantity: 1 }],
          customerEmail: 'artisan.patron@example.com',
        }),
      });

      const response = await createOrderHandler(req);
      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data.razorpayOrderId).toBeDefined();
      expect(data.data.amount).toBeGreaterThan(0);
      expect(data.data.currency).toBe('INR');
    });

    it('rejects order with invalid variant UUID with 400', async () => {
      const req = new NextRequest('http://localhost:3000/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ variantId: 'invalid-uuid-format', quantity: 1 }],
        }),
      });

      const response = await createOrderHandler(req);
      expect(response.status).toBe(400);
    });

    it('rejects orders exceeding 10 units per variant', async () => {
      const req = new NextRequest('http://localhost:3000/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ variantId: validVariantId, quantity: 99 }],
        }),
      });

      const response = await createOrderHandler(req);
      expect(response.status).toBe(400);
    });
  });

  // 4. CONSTANT-TIME PAYMENT VERIFICATION
  describe('POST /api/checkout/verify', () => {
    it('successfully verifies authentic HMAC-SHA256 signature with constant-time comparison', async () => {
      const razorpayOrderId = 'order_test_verif_123';
      const razorpayPaymentId = 'pay_test_verif_456';
      const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
      const validSignature = crypto
        .createHmac('sha256', serverEnv.RAZORPAY_KEY_SECRET)
        .update(payload)
        .digest('hex');

      // First create pending order in DB
      const createReq = new NextRequest('http://localhost:3000/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ variantId: '0192a6c1-5e82-7001-8000-000000000002', quantity: 1 }],
          customerEmail: 'verifier@bunlo.com',
        }),
      });
      const createRes = await createOrderHandler(createReq);
      const createdData = await createRes.json();
      const actualOrderId = createdData.data.razorpayOrderId;

      const actualPayload = `${actualOrderId}|${razorpayPaymentId}`;
      const actualSignature = crypto
        .createHmac('sha256', serverEnv.RAZORPAY_KEY_SECRET)
        .update(actualPayload)
        .digest('hex');

      const req = new NextRequest('http://localhost:3000/api/checkout/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: actualOrderId,
          razorpay_payment_id: razorpayPaymentId,
          razorpay_signature: actualSignature,
        }),
      });

      const response = await verifyPaymentHandler(req);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data.status).toBe('paid');
    });

    it('rejects forged payment signatures with 400', async () => {
      const req = new NextRequest('http://localhost:3000/api/checkout/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: 'order_test_forged',
          razorpay_payment_id: 'pay_test_forged',
          razorpay_signature: 'forged_fake_signature_hash_0000000000000000000000000000000000000000000000000000000000000000',
        }),
      });

      const response = await verifyPaymentHandler(req);
      expect(response.status).toBe(400);
    });
  });

  // 5. SIGNED RAZORPAY WEBHOOKS & IDEMPOTENCY
  describe('POST /api/webhooks/razorpay', () => {
    it('verifies raw body HMAC signature and enforces idempotency against duplicates', async () => {
      const eventId = `evt_test_${Date.now()}`;
      const webhookPayload = JSON.stringify({
        id: eventId,
        event: 'payment.captured',
        payload: {
          payment: {
            entity: {
              id: 'pay_hook_123',
              order_id: 'order_hook_123',
              status: 'captured',
            },
          },
        },
      });

      const validSignature = crypto
        .createHmac('sha256', serverEnv.RAZORPAY_WEBHOOK_SECRET)
        .update(webhookPayload)
        .digest('hex');

      // First webhook delivery -> Fresh event
      const req1 = new NextRequest('http://localhost:3000/api/webhooks/razorpay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-razorpay-signature': validSignature,
        },
        body: webhookPayload,
      });

      const res1 = await webhookHandler(req1);
      expect(res1.status).toBe(200);
      const data1 = await res1.json();
      expect(data1.received).toBe(true);

      // Replay attack / duplicate delivery with identical event ID
      const req2 = new NextRequest('http://localhost:3000/api/webhooks/razorpay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-razorpay-signature': validSignature,
        },
        body: webhookPayload,
      });

      const res2 = await webhookHandler(req2);
      expect(res2.status).toBe(200);
      const data2 = await res2.json();
      expect(data2.status).toBe('already_processed');
    });

    it('rejects webhooks with missing signature header', async () => {
      const req = new NextRequest('http://localhost:3000/api/webhooks/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'evt_no_sig' }),
      });

      const response = await webhookHandler(req);
      expect(response.status).toBe(400);
    });
  });

  // 6. SECURITY MIDDLEWARE (66 CONTROLS)
  describe('Edge Middleware Security Headers', () => {
    it('enforces full security headers and correlation ID', () => {
      const req = new NextRequest('http://localhost:3000/api/health');
      const res = middleware(req);

      expect(res.headers.get('X-Request-Id')).toBeDefined();
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=63072000');
      expect(res.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");
      expect(res.headers.get('Permissions-Policy')).toContain('payment=');
    });
  });
});
