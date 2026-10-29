import { CategoryForm } from '@/components/admin/simple-forms';
import { AdminPageHeader } from '@/components/admin/ui';
import { CategoryGroup } from '@/lib/catalog';
import { requireAdminPage } from '@/server/auth-guard';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Nova categoria' };

export default async function NewCategoryPage() {
  await requireAdminPage();
  return (
    <>
      <AdminPageHeader
        title='Nova categoria'
        back={{ href: '/admin/categorias', label: 'Categorias' }}
      />
      <CategoryForm
        category={{
          name: '',
          slug: '',
          group: CategoryGroup.Jewelry,
          description: null,
          image: null,
          bannerImage: null,
          sortOrder: 0,
          showInMenu: true,
          seoTitle: null,
          seoDescription: null,
        }}
      />
    </>
  );
}
