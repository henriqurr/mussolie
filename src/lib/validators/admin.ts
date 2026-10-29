import { z } from 'zod';

import { CategoryGroup, Metal, PriceMode, PublishStatus } from '@/lib/catalog';

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Use apenas letras minúsculas, números e hífens'
  );
const optionalText = z
  .string()
  .trim()
  .transform((v) => v || null)
  .nullable()
  .default(null);
const checkbox = z.preprocess(
  (v) => v === 'on' || v === 'true' || v === true,
  z.boolean()
);
const json = <T extends z.ZodType>(schema: T) =>
  z
    .string()
    .transform((value, ctx) => {
      try {
        return JSON.parse(value) as unknown;
      } catch {
        ctx.addIssue({ code: 'custom', message: 'Conteúdo inválido' });
        return z.NEVER;
      }
    })
    .pipe(schema);

export const variantInputSchema = z.object({
  id: z.number().int().optional(),
  sku: z.string().trim().min(1, 'Informe o SKU da variação'),
  metal: z.enum([
    Metal.YellowGold,
    Metal.WhiteGold,
    Metal.RoseGold,
    Metal.Platinum,
  ]),
  karat: z.string().trim().min(1),
  width: z
    .string()
    .trim()
    .nullable()
    .transform((v) => v || null),
  priceCents: z.number().int().min(0),
  stock: z.number().int().min(0),
  isDefault: z.boolean(),
});

export type VariantInput = z.infer<typeof variantInputSchema>;

export const productSchema = z.object({
  id: z.coerce.number().int().optional(),
  name: z.string().trim().min(2, 'Informe o nome'),
  sku: z.string().trim().min(2, 'Informe o código'),
  slug: slug.optional().or(z.literal('')),
  subtitle: optionalText,
  description: optionalText,
  categoryId: z.coerce.number().int().positive('Escolha a categoria'),
  collectionId: z.preprocess(
    (v) => (v === '' || v == null ? null : Number(v)),
    z.number().int().positive().nullable()
  ),
  style: optionalText,
  shapes: z.array(z.string()).default([]),
  priceMode: z.enum([PriceMode.Display, PriceMode.OnRequest]),
  sellOnline: checkbox,
  featured: checkbox,
  isNew: checkbox,
  status: z.enum([PublishStatus.Draft, PublishStatus.Published]),
  seoTitle: optionalText,
  seoDescription: optionalText,
  images: json(
    z.array(z.object({ url: z.string().trim().min(1), alt: z.string().trim() }))
  ),
  variants: json(
    z.array(variantInputSchema).min(1, 'Adicione pelo menos uma variação')
  ),
  matching: z.array(z.coerce.number().int()).default([]),
  completeLook: z.array(z.coerce.number().int()).default([]),
  related: z.array(z.coerce.number().int()).default([]),
});

export const categorySchema = z.object({
  id: z.coerce.number().int().optional(),
  name: z.string().trim().min(2, 'Informe o nome'),
  slug: slug.optional().or(z.literal('')),
  group: z.enum([CategoryGroup.Bridal, CategoryGroup.Jewelry]),
  description: optionalText,
  image: optionalText,
  bannerImage: optionalText,
  sortOrder: z.coerce.number().int().default(0),
  showInMenu: checkbox,
  seoTitle: optionalText,
  seoDescription: optionalText,
});

export const collectionSchema = z.object({
  id: z.coerce.number().int().optional(),
  name: z.string().trim().min(2, 'Informe o nome'),
  slug: slug.optional().or(z.literal('')),
  description: optionalText,
  image: optionalText,
  sortOrder: z.coerce.number().int().default(0),
});

export const pageSchema = z.object({
  id: z.coerce.number().int().optional(),
  title: z.string().trim().min(2, 'Informe o título'),
  slug: slug.optional().or(z.literal('')),
  excerpt: optionalText,
  content: z.string().default(''),
  coverImage: optionalText,
  status: z.enum([PublishStatus.Draft, PublishStatus.Published]),
  showInFooter: checkbox,
  seoTitle: optionalText,
  seoDescription: optionalText,
});

export const storeSchema = z.object({
  id: z.coerce.number().int().optional(),
  name: z.string().trim().min(2, 'Informe o nome'),
  address: z.string().trim().min(3, 'Informe o endereço'),
  city: z.string().trim().min(2, 'Informe a cidade'),
  state: z.string().trim().length(2, 'Use a sigla do estado'),
  zip: optionalText,
  phone: optionalText,
  whatsapp: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, '') || null)
    .nullable(),
  hours: optionalText,
  image: optionalText,
  mapUrl: optionalText,
  active: checkbox,
  sortOrder: z.coerce.number().int().default(0),
});

export const userSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome'),
  email: z.email('E-mail inválido').trim().toLowerCase(),
  password: z.string().min(8, 'A senha precisa de pelo menos 8 caracteres'),
  role: z.enum(['admin', 'editor']),
});
