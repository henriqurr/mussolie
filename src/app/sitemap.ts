import type { MetadataRoute } from 'next';

import { getMenu, listProductSlugs } from '@/server/queries/catalog';
import { listPublishedPages } from '@/server/queries/content';

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [menu, products, pages] = await Promise.all([
    getMenu(),
    listProductSlugs(),
    listPublishedPages(),
  ]);

  return [
    { url: base, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/colecoes`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/agendamento`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${base}/concierge`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/lojas`, changeFrequency: 'monthly', priority: 0.4 },
    ...[...menu.bridal, ...menu.jewelry].map((c) => ({
      url: `${base}/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...menu.collections.map((c) => ({
      url: `${base}/colecoes/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...products.map((p) => ({
      url: `${base}/produtos/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...pages.map((p) => ({
      url: `${base}/p/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    })),
  ];
}
