import { z } from 'zod';

const optionalUrl = z.string().trim().default('');

export const generalSettingsSchema = z.object({
  siteName: z.string().trim().min(1).default('Mussoi'),
  tagline: z.string().trim().default(''),
  email: z.string().trim().default(''),
  phone: z.string().trim().default(''),
  whatsapp: z.string().trim().default(''),
  address: z.string().trim().default(''),
});

export const socialSettingsSchema = z.object({
  instagram: optionalUrl,
  facebook: optionalUrl,
  pinterest: optionalUrl,
  youtube: optionalUrl,
  tiktok: optionalUrl,
});

export const announcementSettingsSchema = z.object({
  enabled: z.coerce.boolean().default(false),
  text: z.string().trim().default(''),
  href: z.string().trim().default(''),
});

/**
 * Payment gateway configuration. Only the mock provider is implemented today;
 * the other providers are listed so the admin UI and data shape are ready.
 */
export const paymentSettingsSchema = z.object({
  provider: z
    .enum(['mock', 'mercadopago', 'stripe', 'pagarme'])
    .default('mock'),
  environment: z.enum(['teste', 'producao']).default('teste'),
  publicKey: z.string().trim().default(''),
  secretKey: z.string().trim().default(''),
  pixEnabled: z.coerce.boolean().default(true),
  cardEnabled: z.coerce.boolean().default(true),
  maxInstallments: z.coerce.number().int().min(1).max(12).default(10),
});

export const shippingSettingsSchema = z.object({
  freeShippingFromCents: z.coerce.number().int().min(0).default(500000),
  standardCents: z.coerce.number().int().min(0).default(4900),
  expressCents: z.coerce.number().int().min(0).default(9900),
  storePickup: z.coerce.boolean().default(true),
});

export const settingsSchemas = {
  general: generalSettingsSchema,
  social: socialSettingsSchema,
  announcement: announcementSettingsSchema,
  payment: paymentSettingsSchema,
  shipping: shippingSettingsSchema,
} as const;

export type SettingsKey = keyof typeof settingsSchemas;
export type SettingsValue<K extends SettingsKey> = z.infer<
  (typeof settingsSchemas)[K]
>;
