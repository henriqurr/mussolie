import { notFound } from 'next/navigation';

import { ConfirmActionButton } from '@/components/admin/form-controls';
import { PageForm } from '@/components/admin/simple-forms';
import { AdminLinkButton, AdminPageHeader } from '@/components/admin/ui';
import { PublishStatus } from '@/lib/catalog';
import { deletePage } from '@/server/actions/admin/content';
import { requireAdminPage } from '@/server/auth-guard';
import { adminGetPage } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Editar página' };

export default async function EditPagePage({
  params,
}: PageProps<'/admin/paginas/[id]'>) {
  await requireAdminPage();
  const { id } = await params;
  const page = await adminGetPage(Number(id));
  if (!page) notFound();

  return (
    <>
      <AdminPageHeader
        title={page.title}
        back={{ href: '/admin/paginas', label: 'Páginas' }}
        actions={
          <>
            {page.status === PublishStatus.Published ? (
              <AdminLinkButton
                href={`/p/${page.slug}`}
                target='_blank'
                variant='secondary'>
                Ver no site
              </AdminLinkButton>
            ) : null}
            <ConfirmActionButton
              action={deletePage}
              fields={{ id: page.id }}
              confirmMessage={`Excluir a página "${page.title}"?`}>
              Excluir
            </ConfirmActionButton>
          </>
        }
      />
      <PageForm page={page} />
    </>
  );
}
