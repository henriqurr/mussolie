import { ProductForm } from '@/components/admin/product-form';
import { AdminPageHeader } from '@/components/admin/ui';
import { Metal, PriceMode, PublishStatus } from '@/lib/catalog';
import { requireAdminPage } from '@/server/auth-guard';
import { adminProductOptions } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Novo produto' };

export default async function NewProductPage() {
  await requireAdminPage();
  const options = await adminProductOptions();

  return (
    <>
      <AdminPageHeader
        title='Novo produto'
        back={{ href: '/admin/produtos', label: 'Produtos' }}
      />
      <ProductForm
        categories={options.categories}
        collections={options.collections}
        products={options.products}
        product={{
          name: '',
          sku: '',
          slug: '',
          subtitle: null,
          description: null,
          categoryId: null,
          collectionId: null,
          style: null,
          shapes: [],
          priceMode: PriceMode.Display,
          sellOnline: false,
          featured: false,
          isNew: true,
          status: PublishStatus.Draft,
          seoTitle: null,
          seoDescription: null,
          images: [],
          variants: [
            {
              sku: '',
              metal: Metal.YellowGold,
              karat: '18K',
              width: null,
              priceCents: 0,
              stock: 0,
              isDefault: true,
            },
          ],
          relations: { matching: [], completeLook: [], related: [] },
        }}
      />
    </>
  );
}
