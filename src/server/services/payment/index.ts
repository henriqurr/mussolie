import 'server-only';
import type { SettingsValue } from '@/lib/validators/settings';

import { MockPaymentProvider } from './mock';
import type { PaymentProvider } from './types';

export type { PaymentProvider, PaymentRequest, PaymentResult } from './types';

/**
 * Picks the gateway configured in the admin. Only the mock exists today;
 * real adapters (Mercado Pago, Stripe, Pagar.me) implement `PaymentProvider`.
 */
export function getPaymentProvider(
  config: SettingsValue<'payment'>
): PaymentProvider {
  switch (config.provider) {
    case 'mock':
      return new MockPaymentProvider();
    default:
      console.warn(
        `[payment] provider "${config.provider}" not implemented yet; using mock.`
      );
      return new MockPaymentProvider();
  }
}
