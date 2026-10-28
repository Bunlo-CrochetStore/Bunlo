import express from 'express';
import {
  helmetMiddleware,
  corsMiddleware,
  generalRateLimiter,
  requestContextMiddleware,
  errorHandler,
} from './middleware/security.js';
import productRoutes from './modules/products/productRoutes.js';
import checkoutRoutes from './modules/checkout/checkoutRoutes.js';
import orderRoutes from './modules/orders/orderRoutes.js';
import { handleStripeWebhook } from './modules/webhooks/stripeWebhook.js';

export const app = express();

// 1. SECURITY & LOGGING PERIMETER
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(requestContextMiddleware);

// 2. STRIPE WEBHOOKS RAW BODY MOUNT (Must precede express.json() - Security Control 42)
app.post(
  '/api/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  handleStripeWebhook
);

// 3. STRICT JSON BODY PARSER WITH 10KB LIMIT (Security Control 35)
app.use(express.json({ limit: '10kb' }));

// 4. RATE LIMITER ON STANDARD API ROUTES (Security Control 47)
app.use('/api', generalRateLimiter);

// 5. HEALTH CHECK ENDPOINT (Railway & Monitoring)
app.get(['/health', '/api/health'], (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'bunlo-commerce-api',
  });
});

// 6. BUSINESS ROUTE MOUNTING
app.use('/api/products', productRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/orders', orderRoutes);

// 7. 404 NOT FOUND HANDLER
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found.`,
  });
});

// 8. GLOBAL ERROR HANDLER (Security Controls 8, 54)
app.use(errorHandler);
