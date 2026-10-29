import { notFound } from 'next/navigation';

import { ConfirmActionButton } from '@/components/admin/form-controls';
import { ProductForm } from '@/components/admin/product-form';
import { AdminLinkButton, AdminPageHeader } from '@/components/admin/ui';
import { PublishStatus } from '@/lib/catalog';
import { deleteProduct } from '@/server/actions/admin/products';
import { requireAdminPage } from '@/server/auth-guard';
import { adminGetProduct, adminProductOptions } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Editar produto' };

export default async function EditProductPage({
  params,
}: PageProps<'/admin/produtos/[id]'>) {
  await requireAdminPage();
  const { id } = await params;
  const [product, options] = await Promise.all([
    adminGetProduct(Number(id)),
    adminProductOptions(),
  ]);
  if (!product) notFound();

  const relationIds = (kind: string) =>
    product.relations.filter((r) => r.kind === kind).map((r) => r.relatedId);

  return (
    <>
      <AdminPageHeader
        title={product.name}
        description={product.sku}
        back={{ href: '/admin/produtos', label: 'Produtos' }}
        actions={
          <>
            {product.status === PublishStatus.Published ? (
              <AdminLinkButton
                href={`/produtos/${product.slug}`}
                target='_blank'
                variant='secondary'>
                Ver no site
              </AdminLinkButton>
            ) : null}
            <ConfirmActionButton
              action={deleteProduct}
              fields={{ id: product.id }}
              confirmMessage={`Excluir "${product.name}"? Esta ação não pode ser desfeita.`}>
              Excluir
            </ConfirmActionButton>
          </>
        }
      />
      <ProductForm
        categories={options.categories}
        collections={options.collections}
        products={options.products}
        product={{
          id: product.id,
          name: product.name,
          sku: product.sku,
          slug: product.slug,
          subtitle: product.subtitle,
          description: product.description,
          categoryId: product.categoryId,
          collectionId: product.collectionId,
          style: product.style,
          shapes: product.shapes,
          priceMode: product.priceMode,
          sellOnline: product.sellOnline,
          featured: product.featured,
          isNew: product.isNew,
          status: product.status,
          seoTitle: product.seoTitle,
          seoDescription: product.seoDescription,
          images: product.images.map((i) => ({ url: i.url, alt: i.alt ?? '' })),
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            metal: v.metal,
            karat: v.karat,
            width: v.width,
            priceCents: v.priceCents,
            stock: v.stock,
            isDefault: v.isDefault,
          })),
          relations: {
            matching: relationIds('matching'),
            completeLook: relationIds('complete_look'),
            related: relationIds('related'),
          },
        }}
      />
    </>
  );
}
