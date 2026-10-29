import { count, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';

import { ConfirmActionButton } from '@/components/admin/form-controls';
import { CategoryForm } from '@/components/admin/simple-forms';
import { AdminLinkButton, AdminPageHeader } from '@/components/admin/ui';
import { deleteCategory } from '@/server/actions/admin/catalog';
import { requireAdminPage } from '@/server/auth-guard';
import { db } from '@/server/db/client';
import { products } from '@/server/db/schema';
import { adminGetCategory } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Editar categoria' };

export default async function EditCategoryPage({
  params,
}: PageProps<'/admin/categorias/[id]'>) {
  await requireAdminPage();
  const { id } = await params;
  const category = await adminGetCategory(Number(id));
  if (!category) notFound();
  const [{ value: productCount }] = await db
    .select({ value: count() })
    .from(products)
    .where(eq(products.categoryId, category.id));

  return (
    <>
      <AdminPageHeader
        title={category.name}
        back={{ href: '/admin/categorias', label: 'Categorias' }}
        description={
          productCount
            ? `${productCount} produtos nesta categoria.`
            : 'Nenhum produto nesta categoria.'
        }
        actions={
          <>
            <AdminLinkButton
              href={`/${category.slug}`}
              target='_blank'
              variant='secondary'>
              Ver no site
            </AdminLinkButton>
            {productCount === 0 ? (
              <ConfirmActionButton
                action={deleteCategory}
                fields={{ id: category.id }}
                confirmMessage={`Excluir a categoria "${category.name}"?`}>
                Excluir
              </ConfirmActionButton>
            ) : null}
          </>
        }
      />
      <CategoryForm category={category} />
    </>
  );
}
