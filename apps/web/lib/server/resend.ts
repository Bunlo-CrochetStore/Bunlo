import 'server-only';
import { Resend } from 'resend';
import { serverEnv } from './env';
import { Order } from '@bunlo/shared';

class EmailService {
  private resend: Resend | null = null;
  private isMockMode: boolean = false;

  constructor() {
    if (
      serverEnv.RESEND_API_KEY &&
      !serverEnv.RESEND_API_KEY.includes('mock') &&
      serverEnv.RESEND_API_KEY.startsWith('re_')
    ) {
      try {
        this.resend = new Resend(serverEnv.RESEND_API_KEY);
      } catch (err) {
        console.warn('Failed to initialize Resend client, falling back to mock mode', err);
        this.isMockMode = true;
      }
    } else {
      this.isMockMode = true;
    }
  }

  async sendOrderConfirmation(order: Order): Promise<boolean> {
    const subject = `BUNLO Order Confirmed: #${order.orderNumber}`;
    const formattedAmount =
      order.currency === 'INR'
        ? `₹${(order.totalCents / 100).toLocaleString('en-IN')}`
        : `$${(order.totalCents / 100).toFixed(2)}`;

    const textContent = `
Thank you for supporting artisanal craftsmanship.

Order Number: #${order.orderNumber}
Total Paid: ${formattedAmount} ${order.currency.toUpperCase()}
Status: ${order.status.toUpperCase()}

Your handmade pieces are being lovingly prepared by our master knitters.
For any questions regarding wool care, fiber provenance, or your order dispatch, reply to this email or reach us at hello@bunlo.com.

Warmly,
The BUNLO Collective
    `.trim();

    if (this.isMockMode || !this.resend) {
      console.info(`[MOCK EMAIL SENT] To: ${order.customerEmail} | Subject: ${subject}`);
      return true;
    }

    try {
      const response = await this.resend.emails.send({
        from: `BUNLO Orders <${serverEnv.EMAIL_FROM_ADDRESS}>`,
        to: order.customerEmail,
        subject,
        text: textContent,
      });

      if (response.error) {
        console.error('Resend delivery error:', response.error);
        return false;
      }

      return true;
    } catch (err) {
      console.error('Failed to dispatch transactional email via Resend:', err);
      return false;
    }
  }
}

export const serverEmail = new EmailService();
