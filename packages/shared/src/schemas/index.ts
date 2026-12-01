import { z } from 'zod';

export const checkoutItemSchema = z.object({
  variantId: z.string().uuid({ message: 'Invalid variant ID format' }),
  quantity: z
    .number()
    .int({ message: 'Quantity must be an integer' })
    .min(1, { message: 'Quantity must be at least 1' })
    .max(10, { message: 'Maximum 10 items per variant' }),
}).strict();

export const createCheckoutSessionSchema = z.object({
  items: z
    .array(checkoutItemSchema)
    .min(1, { message: 'Cart must contain at least one item' })
    .max(30, { message: 'Cart cannot exceed 30 line items' }),
  customerEmail: z
    .string()
    .email({ message: 'Invalid email address' })
    .optional(),
  cancelUrl: z
    .string()
    .url({ message: 'Invalid cancel URL' })
    .max(1024),
  successUrl: z
    .string()
    .url({ message: 'Invalid success URL' })
    .max(1024),
}).strict();

export const orderAddressSchema = z.object({
  fullName: z.string().min(2).max(100),
  line1: z.string().min(3).max(150),
  line2: z.string().max(150).optional(),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  postalCode: z.string().min(3).max(20),
  country: z.string().length(2, { message: 'Use 2-letter ISO country code' }),
}).strict();

export const productQuerySchema = z.object({
  category: z.enum(['sweaters', 'cardigans', 'shawls', 'mufflers', 'gloves', 'charms']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
}).strict();

export const contactMessageSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  subject: z.string().min(3).max(150),
  message: z.string().min(10).max(2000),
}).strict();

export const createRazorpayOrderSchema = z.object({
  items: z
    .array(checkoutItemSchema)
    .min(1, { message: 'Cart must contain at least one item' })
    .max(30, { message: 'Cart cannot exceed 30 line items' }),
  customerEmail: z
    .string()
    .email({ message: 'Invalid email address' })
    .optional(),
  customerPhone: z
    .string()
    .max(20)
    .optional(),
}).strict();

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1, { message: 'razorpay_order_id is required' }),
  razorpay_payment_id: z.string().min(1, { message: 'razorpay_payment_id is required' }),
  razorpay_signature: z.string().min(1, { message: 'razorpay_signature is required' }),
  orderId: z.string().optional(),
}).strict();

