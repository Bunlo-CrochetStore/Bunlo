import { Request, Response } from 'express';
import { stripeService } from '../../services/stripe.js';
import { db } from '../../services/supabase.js';
import { emailService } from '../../services/resend.js';
import { logger } from '../../utils/logger.js';
import Stripe from 'stripe';

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'];

  if (!signature || typeof signature !== 'string') {
    logger.warn('Stripe webhook received without stripe-signature header');
    return res.status(400).json({ error: 'Missing stripe-signature header' });
  }

  // Ensure raw buffer is available (Security Control 42)
  const rawBody = req.body;
  if (!Buffer.isBuffer(rawBody)) {
    logger.error('Stripe webhook raw body is not a Buffer. Check Express raw body middleware.');
    return res.status(500).json({ error: 'Internal server error: raw body expected' });
  }

  let event: Stripe.Event;

  try {
    // Cryptographic signature check (Security Control 42)
    event = stripeService.constructWebhookEvent(rawBody, signature);
  } catch (err: any) {
    logger.error({ error: err.message }, 'Stripe webhook signature verification failed');
    return res.status(400).json({ error: `Webhook Signature Verification Failed: ${err.message}` });
  }

  // Idempotency check against webhook_events table (Security Control 43)
  const isFreshEvent = await db.recordWebhookEvent(event.id, event.type, event.data.object);
  if (!isFreshEvent) {
    logger.info(`Duplicate webhook event ${event.id} detected; returning 200 OK without re-processing.`);
    return res.status(200).json({ received: true, status: 'already_processed' });
  }

  logger.info({ eventId: event.id, eventType: event.type }, 'Processing verified Stripe webhook event');

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const customerEmail = session.customer_details?.email || session.customer_email || 'customer@bunlo.com';
        const shippingDetails = session.shipping_details;

        const metadata = session.metadata || {};
        let orderItems: any[] = [];
        if (metadata.itemsJson) {
          try {
            orderItems = JSON.parse(metadata.itemsJson);
          } catch (e) {
            logger.warn('Could not parse itemsJson metadata from checkout session');
          }
        }

        // 1. Atomic inventory reserve / decrement for RTS items (Security Control 45)
        for (const item of orderItems) {
          const success = await db.reserveInventory(item.variantId, item.quantity);
          if (!success) {
            logger.warn(`Failed to atomically reserve inventory for variant ${item.variantId}`);
          }
        }

        // 2. Insert order record into database
        const orderNumber = `BUN-${Date.now().toString().slice(-6)}`;
        const subtotal = session.amount_subtotal || 0;
        const total = session.amount_total || 0;
        const shippingFee = session.total_details?.amount_shipping || 0;
        const tax = session.total_details?.amount_tax || 0;

        const newOrder = await db.createOrder({
          orderNumber,
          customerEmail,
          shippingAddress: {
            fullName: shippingDetails?.name || 'Valued Patron',
            line1: shippingDetails?.address?.line1 || '123 Artisan Lane',
            line2: shippingDetails?.address?.line2 || undefined,
            city: shippingDetails?.address?.city || 'New York',
            state: shippingDetails?.address?.state || 'NY',
            postalCode: shippingDetails?.address?.postal_code || '10001',
            country: shippingDetails?.address?.country || 'US',
          },
          status: 'paid',
          subtotalCents: subtotal,
          shippingCents: shippingFee,
          taxCents: tax,
          totalCents: total,
          currency: session.currency || 'USD',
          stripeCheckoutSessionId: session.id,
          stripePaymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : undefined,
          paidAt: new Date().toISOString(),
        });

        logger.info(`Order #${newOrder.orderNumber} successfully created in Supabase`);

        // 3. Dispatch transactional confirmation email via Resend
        await emailService.sendOrderConfirmation(newOrder);
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        logger.warn({ paymentIntentId: paymentIntent.id, error: paymentIntent.last_payment_error?.message }, 'Payment intent failed');
        break;
      }

      default:
        logger.info(`Unhandled event type: ${event.type}`);
    }

    return res.status(200).json({ received: true });
  } catch (err: any) {
    logger.error({ error: err.message, eventId: event.id }, 'Error processing webhook event');
    return res.status(500).json({ error: 'Internal error processing webhook' });
  }
};
