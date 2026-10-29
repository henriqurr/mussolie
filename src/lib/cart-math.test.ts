import { describe, expect, it } from 'vitest';

import {
  installmentOptions,
  shippingCents,
  shippingOptions,
  subtotalCents,
} from './cart-math';

const shipping = {
  freeShippingFromCents: 500000,
  standardCents: 4900,
  expressCents: 9900,
  storePickup: true,
};

describe('subtotalCents', () => {
  it('multiplies unit price by quantity', () => {
    expect(
      subtotalCents([
        { unitPriceCents: 1000, quantity: 2 },
        { unitPriceCents: 250, quantity: 1 },
      ])
    ).toBe(2250);
  });
});

describe('shipping', () => {
  it('charges standard shipping below the free threshold', () => {
    expect(shippingCents('padrao', 499999, shipping)).toBe(4900);
  });

  it('makes standard shipping free from the threshold, but never express', () => {
    expect(shippingCents('padrao', 500000, shipping)).toBe(0);
    expect(shippingCents('expresso', 500000, shipping)).toBe(9900);
  });

  it('offers store pickup only when enabled', () => {
    expect(shippingOptions(1000, shipping).map((o) => o.method)).toContain(
      'retirada'
    );
    expect(
      shippingOptions(1000, { ...shipping, storePickup: false }).map(
        (o) => o.method
      )
    ).not.toContain('retirada');
    expect(() =>
      shippingCents('retirada', 1000, { ...shipping, storePickup: false })
    ).toThrow();
  });
});

describe('installmentOptions', () => {
  it('caps installments by the configured maximum', () => {
    expect(installmentOptions(10_000_00, 10)).toHaveLength(10);
  });

  it('keeps each installment above the minimum value', () => {
    const options = installmentOptions(90000, 10);
    expect(options).toHaveLength(3);
    expect(options.every((o) => o.valueCents >= 30000)).toBe(true);
  });

  it('always offers at least one installment', () => {
    expect(installmentOptions(100, 10)).toEqual([
      { count: 1, valueCents: 100 },
    ]);
  });
});
