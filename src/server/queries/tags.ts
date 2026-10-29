/** Cache tags shared by queries (`cacheTag`) and mutations (`updateTag`). */
export const TAGS = {
  catalog: 'catalog',
  products: 'products',
  product: (slug: string) => `product:${slug}`,
  home: 'home',
  pages: 'pages',
  page: (slug: string) => `page:${slug}`,
  stores: 'stores',
  settings: 'settings',
} as const;
