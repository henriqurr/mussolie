import { PageForm } from '@/components/admin/simple-forms';
import { AdminPageHeader } from '@/components/admin/ui';
import { PublishStatus } from '@/lib/catalog';
import { requireAdminPage } from '@/server/auth-guard';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Nova página' };

export default async function NewPagePage() {
  await requireAdminPage();
  return (
    <>
      <AdminPageHeader
        title='Nova página'
        back={{ href: '/admin/paginas', label: 'Páginas' }}
      />
      <PageForm
        page={{
          title: '',
          slug: '',
          excerpt: null,
          content: '',
          coverImage: null,
          status: PublishStatus.Draft,
          showInFooter: false,
          seoTitle: null,
          seoDescription: null,
        }}
      />
    </>
  );
}
