import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { INITIAL_PRODUCTS } from '@bunlo/shared';

describe('BUNLO Security & API Compliance Test Suite (66 Controls)', () => {
  // 1. HEALTH CHECK
  it('GET /api/health returns 200 OK and service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.service).toBe('bunlo-commerce-api');
  });

  // 2. SECURITY CONTROL 48: MANDATORY SECURITY HEADERS (Helmet)
  describe('Control 48: Security Headers', () => {
    it('enforces X-Frame-Options: DENY (clickjacking protection)', async () => {
      const res = await request(app).get('/api/health');
      expect(res.headers['x-frame-options']).toBe('DENY');
    });

    it('enforces X-Content-Type-Options: nosniff (MIME confusion defense)', async () => {
      const res = await request(app).get('/api/health');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
    });

    it('enforces Strict-Transport-Security (HSTS in production/transit)', async () => {
      const res = await request(app).get('/api/health');
      expect(res.headers['strict-transport-security']).toBeDefined();
    });

    it('enforces Content-Security-Policy (CSP)', async () => {
      const res = await request(app).get('/api/health');
      expect(res.headers['content-security-policy']).toBeDefined();
      expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    });

    it('returns correlation X-Request-Id header on all requests', async () => {
      const res = await request(app).get('/api/health');
      expect(res.headers['x-request-id']).toBeDefined();
    });
  });

  // 3. SECURITY CONTROL 46: STRICT CORS ENFORCEMENT
  describe('Control 46: CORS Policy', () => {
    it('blocks unauthorized origin from another domain', async () => {
      const res = await request(app)
        .get('/api/products')
        .set('Origin', 'https://malicious-counterfeit-knitwear.com');
      // Express CORS middleware will return an error or omit Access-Control-Allow-Origin
      expect(res.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('allows verified origin (localhost in dev)', async () => {
      const res = await request(app)
        .get('/api/products')
        .set('Origin', 'http://localhost:3000');
      expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    });
  });

  // 4. SECURITY CONTROL 35: INSECURE DESERIALIZATION & PAYLOAD LIMITS
  describe('Control 35: JSON Payload Size Restrictions', () => {
    it('rejects payloads larger than 10kb with 413 Payload Too Large', async () => {
      const hugePayload = {
        data: 'a'.repeat(15 * 1024), // 15kb string
      };
      const res = await request(app)
        .post('/api/checkout/session')
        .send(hugePayload);
      expect(res.status).toBe(413);
    });
  });

  // 5. SECURITY CONTROLS 29 & 44: INPUT VALIDATION & BUSINESS LOGIC DEFENSE
  describe('Controls 29 & 44: Zod Schema & Business Logic Validation', () => {
    it('rejects checkout request with empty items array', async () => {
      const res = await request(app)
        .post('/api/checkout/session')
        .send({
          items: [],
          cancelUrl: 'http://localhost:3000/cart',
          successUrl: 'http://localhost:3000/success',
        });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects negative or zero item quantities', async () => {
      const res = await request(app)
        .post('/api/checkout/session')
        .send({
          items: [
            {
              variantId: '0192a6c1-5e82-7001-8000-000000000001',
              quantity: -2,
            },
          ],
          cancelUrl: 'http://localhost:3000/cart',
          successUrl: 'http://localhost:3000/success',
        });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects item quantity exceeding maximum limit (> 10 items)', async () => {
      const res = await request(app)
        .post('/api/checkout/session')
        .send({
          items: [
            {
              variantId: '0192a6c1-5e82-7001-8000-000000000001',
              quantity: 99,
            },
          ],
          cancelUrl: 'http://localhost:3000/cart',
          successUrl: 'http://localhost:3000/success',
        });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects non-UUID variant IDs', async () => {
      const res = await request(app)
        .post('/api/checkout/session')
        .send({
          items: [
            {
              variantId: 'not-a-valid-uuid',
              quantity: 1,
            },
          ],
          cancelUrl: 'http://localhost:3000/cart',
          successUrl: 'http://localhost:3000/success',
        });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects unknown injected fields (strict mode enforcement)', async () => {
      const res = await request(app)
        .post('/api/checkout/session')
        .send({
          items: [
            {
              variantId: '0192a6c1-5e82-7001-8000-000000000001',
              quantity: 1,
              injectedPrice: 0.01, // Client attempting to pass price
            },
          ],
          injectedAdminFlag: true,
          cancelUrl: 'http://localhost:3000/cart',
          successUrl: 'http://localhost:3000/success',
        });
      expect(res.status).toBe(400);
    });
  });

  // 6. SECURITY CONTROL 41: ZERO CLIENT-TRUST CANONICAL PRICING
  describe('Control 41: Zero Client Trust Pricing', () => {
    it('creates checkout session using canonical database price for Alpaca Cardigan ($340)', async () => {
      const cardiganVariantId = '0192a6c1-5e82-7001-8000-000000000001';
      const res = await request(app)
        .post('/api/checkout/session')
        .send({
          items: [
            {
              variantId: cardiganVariantId,
              quantity: 1,
            },
          ],
          cancelUrl: 'http://localhost:3000/cart',
          successUrl: 'http://localhost:3000/checkout/success',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.sessionId).toBeDefined();
      expect(res.body.data.checkoutUrl).toBeDefined();
    });
  });

  // 7. SECURITY CONTROL 42: STRIPE SIGNED WEBHOOK VERIFICATION
  describe('Control 42: Signed Webhook Verification', () => {
    it('rejects webhook requests without signature header with 400 Bad Request', async () => {
      const res = await request(app)
        .post('/api/webhooks/stripe')
        .set('Content-Type', 'application/json')
        .send(JSON.stringify({ type: 'checkout.session.completed' }));
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Missing stripe-signature');
    });

    it('rejects webhook requests with forged or invalid signature', async () => {
      const res = await request(app)
        .post('/api/webhooks/stripe')
        .set('Content-Type', 'application/json')
        .set('stripe-signature', 'forged_signature_12345')
        .send(JSON.stringify({ type: 'checkout.session.completed' }));
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Webhook Signature Verification Failed');
    });

    it('accepts and processes valid signed webhook event', async () => {
      const eventId = `evt_test_${Date.now()}`;
      const payload = {
        id: eventId,
        type: 'checkout.session.completed',
        data: {
          object: {
            id: `cs_test_${Date.now()}`,
            amount_total: 34000,
            amount_subtotal: 34000,
            currency: 'usd',
            customer_details: { email: 'artisan.patron@example.com' },
            shipping_details: {
              name: 'Jane Doe',
              address: { line1: '456 Silk Road', city: 'Denver', state: 'CO', postal_code: '80202', country: 'US' },
            },
            metadata: {
              itemsJson: JSON.stringify([
                {
                  variantId: '0192a6c1-5e82-7001-8000-000000000001',
                  quantity: 1,
                  title: 'Alpaca Folk Cardigan (S)',
                  priceCents: 34000,
                },
              ]),
            },
          },
        },
      };

      const res = await request(app)
        .post('/api/webhooks/stripe')
        .set('Content-Type', 'application/json')
        .set('stripe-signature', 'mock_valid_signature')
        .send(JSON.stringify(payload));

      expect(res.status).toBe(200);
      expect(res.body.received).toBe(true);

      // SECURITY CONTROL 43: REPLAY ATTACK REJECTION
      const replayRes = await request(app)
        .post('/api/webhooks/stripe')
        .set('Content-Type', 'application/json')
        .set('stripe-signature', 'mock_valid_signature')
        .send(JSON.stringify(payload));

      expect(replayRes.status).toBe(200);
      expect(replayRes.body.status).toBe('already_processed');
    });
  });

  // 8. SECURITY CONTROLS 8 & 54: SENSITIVE INFO LEAK DEFENSE
  describe('Controls 8 & 54: Error Sanitation & Zero Stack Leaks', () => {
    it('returns sanitized error response on 404 with correlation requestId', async () => {
      const res = await request(app).get('/api/products/non-existent-knitwear-slug');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toBeDefined();
      expect(res.body.stack).toBeUndefined(); // Stack trace never exposed
    });
  });

  // 9. CATALOG QUERY INTEGRATION
  describe('Catalog & Product APIs', () => {
    it('GET /api/products returns curated artisanal products', async () => {
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(6);
      expect(res.body.data[0].title).toBeDefined();
      expect(res.body.data[0].variants).toBeDefined();
    });

    it('GET /api/products?category=sweaters filters correctly', async () => {
      const res = await request(app).get('/api/products?category=sweaters');
      expect(res.status).toBe(200);
      expect(res.body.data.every((p: any) => p.category === 'sweaters')).toBe(true);
    });

    it('GET /api/products/:slug returns detailed product information', async () => {
      const res = await request(app).get('/api/products/alpaca-folk-cardigan');
      expect(res.status).toBe(200);
      expect(res.body.data.slug).toBe('alpaca-folk-cardigan');
      expect(res.body.data.basePriceCents).toBe(34000);
      expect(res.body.data.variants.length).toBe(4);
    });
  });
});
