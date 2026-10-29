import { describe, expect, it } from 'vitest';

import { MockPaymentProvider } from './mock';
import { PaymentStatus } from './types';

const base = {
  orderId: '9ea934c6-2ad7-48e6-baa5-5ca26747967e',
  amountCents: 293900,
  installments: 1,
  customer: {
    name: 'Cliente Teste',
    email: 'teste@example.com',
    document: '00000000000',
  },
};

describe('MockPaymentProvider', () => {
  const provider = new MockPaymentProvider();

  it('returns a pending Pix with a copy-and-paste code', async () => {
    const result = await provider.createPayment({ ...base, method: 'pix' });
    expect(result.status).toBe(PaymentStatus.Pending);
    expect(result.pix?.copyPaste).toContain('2939.00');
  });

  it('approves regular test cards and stores only the last digits', async () => {
    const result = await provider.createPayment({
      ...base,
      method: 'cartao',
      card: {
        number: '4111 1111 1111 1111',
        holder: 'TESTE',
        expiry: '12/30',
        cvv: '123',
      },
    });
    expect(result.status).toBe(PaymentStatus.Approved);
    expect(result.details).toEqual({
      method: 'cartao',
      last4: '1111',
      installments: 1,
    });
    expect(JSON.stringify(result)).not.toContain('4111111111111111');
  });

  it('declines the documented test card', async () => {
    const result = await provider.createPayment({
      ...base,
      method: 'cartao',
      card: {
        number: '4000 0000 0000 0002',
        holder: 'TESTE',
        expiry: '12/30',
        cvv: '123',
      },
    });
    expect(result.status).toBe(PaymentStatus.Declined);
    expect(result.message).toBeTruthy();
  });
});
