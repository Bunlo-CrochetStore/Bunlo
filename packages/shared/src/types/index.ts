export type ProductCategory = 
  | 'sweaters'
  | 'cardigans'
  | 'shawls'
  | 'mufflers'
  | 'gloves'
  | 'charms';

export type ProductSize = 'S' | 'M' | 'L' | 'XL' | 'One Size';

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  displayOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  title: string;
  size: ProductSize;
  color: string;
  priceAdjustmentCents: number;
  inventoryCount: number;
  isAvailable: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  basePriceCents: number;
  currency: string;
  isMadeToOrder: boolean;
  leadTimeDays: number;
  isActive: boolean;
  fiberComposition: string;
  originRegion: string;
  artisanGroup: string;
  careInstructions: string;
  images: ProductImage[];
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface CartLineItem {
  id: string;
  variantId: string;
  productId: string;
  productSlug: string;
  productTitle: string;
  variantTitle: string;
  size: ProductSize;
  color: string;
  unitPriceCents: number;
  quantity: number;
  imageUrl: string;
  maxStock: number;
  isMadeToOrder: boolean;
}

export interface CartState {
  items: CartLineItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  currency: string;
  totalItemsCount: number;
}

export type OrderStatus = 
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderAddress {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  variantId: string;
  productTitle: string;
  variantTitle: string;
  sku: string;
  unitPriceCents: number;
  quantity: number;
  totalPriceCents: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress: OrderAddress;
  billingAddress?: OrderAddress;
  status: OrderStatus;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  currency: string;
  stripeCheckoutSessionId?: string;
  stripePaymentIntentId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
}

export interface CreateCheckoutSessionRequest {
  items: Array<{
    variantId: string;
    quantity: number;
  }>;
  customerEmail?: string;
  cancelUrl: string;
  successUrl: string;
}

export interface CreateCheckoutSessionResponse {
  sessionId: string;
  checkoutUrl: string;
}

export interface CreateRazorpayOrderRequest {
  items: Array<{
    variantId: string;
    quantity: number;
  }>;
  customerEmail?: string;
  customerPhone?: string;
}

export interface CreateRazorpayOrderResponse {
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface VerifyPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  orderId?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  requestId?: string;
}
