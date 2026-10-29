import { messages } from '@/i18n';

import {
  PaymentStatus,
  type PaymentProvider,
  type PaymentRequest,
  type PaymentResult,
} from './types';

/** Card numbers that the mock declines; any other valid-looking number is approved. */
export const MOCK_DECLINED_CARDS = ['4000000000000002', '4000000000009995'];

/**
 * Simulated gateway for development and demos.
 * - Pix: returns a pending payment with a fake copy-and-paste code.
 * - Card: approves, unless the number is in MOCK_DECLINED_CARDS.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly id = 'mock';

  async createPayment(request: PaymentRequest): Promise<PaymentResult> {
    const externalId = `mock_${request.orderId.slice(0, 8)}_${request.method}`;

    if (request.method === 'pix') {
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
      return {
        status: PaymentStatus.Pending,
        externalId,
        pix: {
          copyPaste: `00020126MOCK.PIX.MUSSOI${request.orderId.replace(/-/g, '').slice(0, 20).toUpperCase()}5204000053039865406${(request.amountCents / 100).toFixed(2)}6304ABCD`,
          expiresAt,
        },
        details: { method: 'pix', expiresAt },
      };
    }

    const digits = request.card?.number.replace(/\D/g, '') ?? '';
    const last4 = digits.slice(-4);
    const details = {
      method: 'cartao',
      last4,
      installments: request.installments,
    };

    if (!digits || MOCK_DECLINED_CARDS.includes(digits)) {
      return {
        status: PaymentStatus.Declined,
        externalId,
        message: messages.checkout.cardDeclined,
        details,
      };
    }
    return { status: PaymentStatus.Approved, externalId, details };
  }
}
