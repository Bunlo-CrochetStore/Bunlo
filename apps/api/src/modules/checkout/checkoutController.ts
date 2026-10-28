import { Request, Response, NextFunction } from 'express';
import { createCheckoutSessionSchema } from '@bunlo/shared';
import { stripeService } from '../../services/stripe.js';
import { logger } from '../../utils/logger.js';

export const createCheckoutSession = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. STRICT ZOD SCHEMA VALIDATION (Security Control 29, 31)
    const validatedData = createCheckoutSessionSchema.parse(req.body);

    logger.info({
      action: 'CREATE_CHECKOUT_SESSION',
      itemsCount: validatedData.items.length,
      customerEmail: validatedData.customerEmail,
    });

    // 2. SERVER-SIDE CANONICAL PRICE LOOKUP & STRIPE SESSION CREATION (Security Control 41)
    const session = await stripeService.createCheckoutSession({
      items: validatedData.items,
      customerEmail: validatedData.customerEmail,
      successUrl: validatedData.successUrl,
      cancelUrl: validatedData.cancelUrl,
    });

    res.status(200).json({
      success: true,
      data: session,
    });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid checkout request data.',
        details: err.errors,
      });
    }
    next(err);
  }
};
