import { z } from 'zod';

import { CategoryGroup, SortOption } from '@/lib/catalog';

const link = z.string().trim().min(1, 'Informe o link');
const image = z.string().trim().min(1, 'Escolha uma imagem');

export const heroSchema = z.object({
  slides: z
    .array(
      z.object({
        image,
        imageAlt: z.string().trim().default(''),
        videoDesktop: z.string().trim().default(''),
        videoMobile: z.string().trim().default(''),
        title: z.string().trim().min(1, 'Informe o título'),
        text: z.string().trim().default(''),
        ctaLabel: z.string().trim().min(1, 'Informe o texto do botão'),
        ctaHref: link,
      })
    )
    .min(1, 'Adicione pelo menos um slide'),
  intervalSeconds: z.coerce.number().int().min(3).max(20).default(7),
});

export const productCarouselSchema = z.object({
  title: z.string().trim().min(1),
  source: z
    .enum([SortOption.Newest, SortOption.Featured])
    .default(SortOption.Newest),
  limit: z.coerce.number().int().min(4).max(16).default(8),
});

export const categoryGridSchema = z.object({
  title: z.string().trim().min(1),
  group: z.enum([CategoryGroup.Bridal, CategoryGroup.Jewelry]),
});

export const featureBannerSchema = z.object({
  image,
  imageAlt: z.string().trim().default(''),
  title: z.string().trim().min(1),
  text: z.string().trim().default(''),
  ctaLabel: z.string().trim().min(1),
  ctaHref: link,
});

export const standardsSchema = z.object({
  title: z.string().trim().min(1),
  items: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        text: z.string().trim().min(1),
        image,
        href: link,
      })
    )
    .min(2)
    .max(6),
});

export const conciergeSchema = z.object({
  image,
  title: z.string().trim().min(1),
  primaryLabel: z.string().trim().min(1),
  primaryHref: link,
  secondaryLabel: z.string().trim().min(1),
  secondaryHref: link,
});

export const homeSectionSchemas = {
  hero: heroSchema,
  productCarousel: productCarouselSchema,
  categoryGrid: categoryGridSchema,
  featureBanner: featureBannerSchema,
  standards: standardsSchema,
  concierge: conciergeSchema,
} as const;

export type HomeSectionType = keyof typeof homeSectionSchemas;
export type HeroData = z.infer<typeof heroSchema>;
export type ProductCarouselData = z.infer<typeof productCarouselSchema>;
export type CategoryGridData = z.infer<typeof categoryGridSchema>;
export type FeatureBannerData = z.infer<typeof featureBannerSchema>;
export type StandardsData = z.infer<typeof standardsSchema>;
export type ConciergeData = z.infer<typeof conciergeSchema>;

export type HomeSection =
  | { id: number; key: string; type: 'hero'; data: HeroData }
  | {
      id: number;
      key: string;
      type: 'productCarousel';
      data: ProductCarouselData;
    }
  | { id: number; key: string; type: 'categoryGrid'; data: CategoryGridData }
  | { id: number; key: string; type: 'featureBanner'; data: FeatureBannerData }
  | { id: number; key: string; type: 'standards'; data: StandardsData }
  | { id: number; key: string; type: 'concierge'; data: ConciergeData };

export function isHomeSectionType(type: string): type is HomeSectionType {
  return type in homeSectionSchemas;
}

export const HOME_SECTION_LABELS: Record<HomeSectionType, string> = {
  hero: 'Destaque principal',
  productCarousel: 'Carrossel de produtos',
  categoryGrid: 'Grade de categorias',
  featureBanner: 'Banner com chamada',
  standards: 'Padrão Mussoi',
  concierge: 'Atendimento',
};
