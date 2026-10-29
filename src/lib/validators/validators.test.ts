import { describe, expect, it } from 'vitest';

import { HOME_SECTIONS, SETTINGS } from '../../../scripts/seed-data';
import { parsePriceToCents } from '../format';
import { hasRole } from '../roles';
import { productSchema } from './admin';
import { checkoutSchema, formValues } from './forms';
import { homeSectionSchemas, isHomeSectionType } from './home';
import { settingsSchemas, type SettingsKey } from './settings';

const checkoutBase = {
  name: 'Cliente Teste',
  email: 'teste@example.com',
  phone: '11999990000',
  document: '000.000.000-00',
  zip: '01000-000',
  street: 'Rua de Teste',
  number: '10',
  district: 'Centro',
  city: 'São Paulo',
  state: 'SP',
  shippingMethod: 'padrao',
};

describe('checkoutSchema', () => {
  it('accepts Pix without card data and normalizes documents', () => {
    const result = checkoutSchema.parse({
      ...checkoutBase,
      paymentMethod: 'pix',
    });
    expect(result.document).toBe('00000000000');
    expect(result.zip).toBe('01000000');
  });

  it('requires card fields when paying by card', () => {
    const result = checkoutSchema.safeParse({
      ...checkoutBase,
      paymentMethod: 'cartao',
    });
    expect(result.success).toBe(false);
    const paths = result.error!.issues.map((i) => i.path[0]);
    expect(paths).toEqual(
      expect.arrayContaining([
        'cardNumber',
        'cardName',
        'cardExpiry',
        'cardCvv',
      ])
    );
  });
});

describe('formValues', () => {
  it('never echoes excluded fields back', () => {
    const fd = new FormData();
    fd.set('name', 'Ana');
    fd.set('cardNumber', '4111111111111111');
    expect(formValues(fd, ['cardNumber'])).toEqual({ name: 'Ana' });
  });
});

describe('productSchema', () => {
  const base = {
    name: 'Anel',
    sku: 'MS-1',
    categoryId: '1',
    collectionId: '',
    priceMode: 'display',
    status: 'published',
    images: '[]',
    variants: JSON.stringify([
      {
        sku: 'MS-1-OU',
        metal: 'yellow-gold',
        karat: '18K',
        width: null,
        priceCents: 100000,
        stock: 1,
        isDefault: true,
      },
    ]),
  };

  it('parses JSON fields and checkbox values', () => {
    const result = productSchema.parse({ ...base, sellOnline: 'on' });
    expect(result.sellOnline).toBe(true);
    expect(result.featured).toBe(false);
    expect(result.collectionId).toBeNull();
    expect(result.variants[0].priceCents).toBe(100000);
  });

  it('rejects a product without variants', () => {
    expect(productSchema.safeParse({ ...base, variants: '[]' }).success).toBe(
      false
    );
  });

  it('rejects malformed slugs', () => {
    expect(
      productSchema.safeParse({ ...base, slug: 'Anel Bonito' }).success
    ).toBe(false);
  });
});

describe('seed content', () => {
  it('every seeded home section matches its schema', () => {
    for (const section of HOME_SECTIONS) {
      expect(isHomeSectionType(section.type)).toBe(true);
      if (!isHomeSectionType(section.type)) continue;
      expect(
        homeSectionSchemas[section.type].safeParse(section.data).success,
        section.key
      ).toBe(true);
    }
  });

  it('every seeded settings group matches its schema', () => {
    for (const [key, value] of Object.entries(SETTINGS)) {
      expect(
        settingsSchemas[key as SettingsKey].safeParse(value).success,
        key
      ).toBe(true);
    }
  });
});

describe('parsePriceToCents', () => {
  it('reads Brazilian formatted prices', () => {
    expect(parsePriceToCents('2.990,00')).toBe(299000);
    expect(parsePriceToCents('R$ 1.234,5')).toBe(123450);
    expect(parsePriceToCents('abc')).toBe(0);
  });
});

describe('hasRole', () => {
  it('lets admins do editor work but not the reverse', () => {
    expect(hasRole('admin', 'editor')).toBe(true);
    expect(hasRole('editor', 'editor')).toBe(true);
    expect(hasRole('editor', 'admin')).toBe(false);
    expect(hasRole(undefined, 'editor')).toBe(false);
    expect(hasRole('visitante', 'editor')).toBe(false);
  });
});
