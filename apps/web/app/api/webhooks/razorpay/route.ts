import { NextRequest, NextResponse } from 'next/server';
import { serverRazorpay } from '@/lib/server/razorpay';
import { serverDb } from '@/lib/server/supabase';
import { serverEmail } from '@/lib/server/resend';

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('x-razorpay-signature');
    if (!signature) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing x-razorpay-signature header',
        },
        { status: 400 }
      );
    }

    // Read raw unparsed body for cryptographic HMAC verification
    const rawBody = await request.text();

    const isValidSignature = serverRazorpay.verifyWebhookSignature(rawBody, signature);
    if (!isValidSignature) {
      return NextResponse.json(
        {
          success: false,
          error: 'Webhook cryptographic signature verification failed',
        },
        { status: 400 }
      );
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: 'Malformed JSON payload',
        },
        { status: 400 }
      );
    }

    const eventId = String(payload.id || `evt_${Date.now()}`);
    const eventType = String(payload.event || 'unknown');

    // Idempotency defense against replay attacks (record into webhook_events)
    const isFreshEvent = await serverDb.recordWebhookEvent(eventId, eventType, payload);
    if (!isFreshEvent) {
      return NextResponse.json(
        {
          received: true,
          status: 'already_processed',
        },
        { status: 200 }
      );
    }

    // Process payment completion events
    if (eventType === 'order.paid' || eventType === 'payment.captured') {
      const paymentEntity = (payload.payload as any)?.payment?.entity;
      const orderEntity = (payload.payload as any)?.order?.entity;
      const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
      const razorpayPaymentId = paymentEntity?.id;

      if (razorpayOrderId && razorpayPaymentId) {
        const updatedOrder = await serverDb.updateOrderPayment(razorpayOrderId, {
          razorpayPaymentId,
          status: 'paid',
          paidAt: new Date().toISOString(),
        });

        if (updatedOrder) {
          // Trigger confirmation email
          await serverEmail.sendOrderConfirmation(updatedOrder);
        }
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Razorpay webhook processing error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal webhook processing failure',
      },
      { status: 500 }
    );
  }
}
