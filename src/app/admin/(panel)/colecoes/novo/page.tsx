import { CollectionForm } from '@/components/admin/simple-forms';
import { AdminPageHeader } from '@/components/admin/ui';
import { requireAdminPage } from '@/server/auth-guard';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Nova coleção' };

export default async function NewCollectionPage() {
  await requireAdminPage();
  return (
    <>
      <AdminPageHeader
        title='Nova coleção'
        back={{ href: '/admin/colecoes', label: 'Coleções' }}
      />
      <CollectionForm
        collection={{
          name: '',
          slug: '',
          description: null,
          image: null,
          sortOrder: 0,
        }}
      />
    </>
  );
}
