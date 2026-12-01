import { NextRequest, NextResponse } from 'next/server';
import { createRazorpayOrderSchema } from '@bunlo/shared';
import { serverDb } from '@/lib/server/supabase';
import { serverRazorpay } from '@/lib/server/razorpay';
import { serverEnv } from '@/lib/server/env';
import { checkRateLimit } from '@/lib/server/rateLimit';

export async function POST(request: NextRequest) {
  try {
    // 1. RATE LIMITING DEFENSE
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown-client';
    const rateLimit = await checkRateLimit(`checkout:${ip}`, 30, 60000);
    if (!rateLimit.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded for checkout initiation. Please retry shortly.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': '60',
            'X-RateLimit-Limit': String(rateLimit.limit),
            'X-RateLimit-Remaining': String(rateLimit.remaining),
            'X-RateLimit-Reset': String(rateLimit.reset),
          },
        }
      );
    }

    // 2. STRICT SCHEMA VALIDATION
    const body = await request.json().catch(() => null);
    const parsed = createRazorpayOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid order creation request',
          details: parsed.error.format(),
        },
        { status: 400 }
      );
    }

    const { items, customerEmail, customerPhone } = parsed.data;

    // 3. ZERO CLIENT TRUST — CANONICAL PRICE LOOKUP & ATOMIC INVENTORY RESERVATION
    let calculatedSubtotalPaise = 0;
    const resolvedOrderItems = [];

    for (const item of items) {
      const variantRecord = await serverDb.getVariantById(item.variantId);
      if (!variantRecord) {
        return NextResponse.json(
          {
            success: false,
            error: `Product variant ${item.variantId} not found in catalog`,
          },
          { status: 404 }
        );
      }

      const { variant, product } = variantRecord;

      // Price calculation: basePrice + variantAdjustment (in paise)
      const canonicalUnitPrice = product.basePriceCents + variant.priceAdjustmentCents;

      // Check stock & atomically reserve inventory if not Made-to-Order
      if (!product.isMadeToOrder) {
        const reserved = await serverDb.reserveInventory(variant.id, item.quantity);
        if (!reserved) {
          return NextResponse.json(
            {
              success: false,
              error: `Insufficient inventory for ${product.title} (${variant.size})`,
            },
            { status: 400 }
          );
        }
      }

      calculatedSubtotalPaise += canonicalUnitPrice * item.quantity;
      resolvedOrderItems.push({
        id: crypto.randomUUID(),
        orderId: '',
        variantId: variant.id,
        productTitle: product.title,
        variantTitle: `${variant.size} - ${variant.color}`,
        sku: variant.sku,
        unitPriceCents: canonicalUnitPrice,
        quantity: item.quantity,
        totalPriceCents: canonicalUnitPrice * item.quantity,
      });
    }

    // Free shipping worldwide as specified in BUNLO PRD
    const shippingPaise = 0;
    const taxPaise = 0;
    const totalPaise = calculatedSubtotalPaise + shippingPaise + taxPaise;

    // 4. GENERATE RECEIPT & CALL RAZORPAY API
    const receipt = `bun_rcpt_${Date.now().toString().slice(-8)}`;
    const razorpayOrder = await serverRazorpay.createOrder({
      amountPaise: totalPaise,
      currency: 'INR',
      receipt,
      notes: {
        customerEmail: customerEmail || 'anonymous',
        itemCount: String(items.length),
      },
    });

    // 5. INSERT PENDING ORDER INTO SUPABASE
    const orderNumber = `BUN-${Date.now().toString().slice(-6)}`;
    const createdOrder = await serverDb.createOrder({
      orderNumber,
      customerEmail: customerEmail || 'guest@bunlo.com',
      customerPhone,
      status: 'pending',
      subtotalCents: calculatedSubtotalPaise,
      shippingCents: shippingPaise,
      taxCents: taxPaise,
      totalCents: totalPaise,
      currency: 'INR',
      razorpayOrderId: razorpayOrder.id,
      items: resolvedOrderItems,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          orderId: createdOrder.id,
          orderNumber: createdOrder.orderNumber,
          razorpayOrderId: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          keyId: serverEnv.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_mock_key_id',
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Checkout create-order error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create checkout order',
      },
      { status: 500 }
    );
  }
}
