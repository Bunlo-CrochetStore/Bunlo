import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSchema } from '@bunlo/shared';
import { serverRazorpay } from '@/lib/server/razorpay';
import { serverDb } from '@/lib/server/supabase';
import { serverEmail } from '@/lib/server/resend';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = verifyPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid payment verification payload',
          details: parsed.error.format(),
        },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

    // Cryptographic signature check with constant-time comparison
    const isValidSignature = serverRazorpay.verifyPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!isValidSignature) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cryptographic signature mismatch. Payment verification failed.',
        },
        { status: 400 }
      );
    }

    // Update order status in Supabase
    const updatedOrder = await serverDb.updateOrderPayment(razorpay_order_id, {
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      status: 'paid',
      paidAt: new Date().toISOString(),
    });

    if (!updatedOrder) {
      return NextResponse.json(
        {
          success: false,
          error: `Order with Razorpay ID '${razorpay_order_id}' not found`,
        },
        { status: 404 }
      );
    }

    // Trigger transactional confirmation email via Resend
    await serverEmail.sendOrderConfirmation(updatedOrder);

    return NextResponse.json(
      {
        success: true,
        message: 'Payment verified successfully',
        data: {
          orderNumber: updatedOrder.orderNumber,
          status: updatedOrder.status,
          paidAt: updatedOrder.paidAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to verify payment',
      },
      { status: 500 }
    );
  }
}
