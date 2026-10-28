import { Resend } from 'resend';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { Order } from '@bunlo/shared';

class EmailService {
  private resend: Resend | null = null;
  private isMockMode: boolean = false;

  constructor() {
    if (env.RESEND_API_KEY && !env.RESEND_API_KEY.includes('mock') && env.RESEND_API_KEY.startsWith('re_')) {
      this.resend = new Resend(env.RESEND_API_KEY);
      logger.info('Resend SDK initialized for transactional emails');
    } else {
      logger.info('Using mock EmailService for local development/testing');
      this.isMockMode = true;
    }
  }

  async sendOrderConfirmation(order: Order): Promise<boolean> {
    const subject = `BUNLO Order Confirmed: #${order.orderNumber}`;
    const textContent = `
Thank you for supporting artisanal craftsmanship.

Order Number: #${order.orderNumber}
Total Paid: $${(order.totalCents / 100).toFixed(2)} ${order.currency.toUpperCase()}
Status: ${order.status.toUpperCase()}

Your handmade pieces are being prepared by our master knitters.
For any questions regarding wool care or your order, reply to this email or contact hello@bunlo.com.

Warmly,
The BUNLO Collective
    `.trim();

    if (this.isMockMode || !this.resend) {
      logger.info(`[MOCK EMAIL SENT] To: ${order.customerEmail} | Subject: ${subject}`);
      return true;
    }

    try {
      const response = await this.resend.emails.send({
        from: `BUNLO Orders <${env.EMAIL_FROM_ADDRESS}>`,
        to: order.customerEmail,
        subject,
        text: textContent,
      });

      if (response.error) {
        logger.error({ error: response.error }, 'Resend delivery error');
        return false;
      }

      logger.info(`Order confirmation email dispatched for order ${order.orderNumber}`);
      return true;
    } catch (err) {
      logger.error({ err }, 'Failed to dispatch transactional email via Resend');
      return false;
    }
  }
}

export const emailService = new EmailService();
