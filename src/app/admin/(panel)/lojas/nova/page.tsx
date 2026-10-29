import { StoreForm } from '@/components/admin/simple-forms';
import { AdminPageHeader } from '@/components/admin/ui';
import { requireAdminPage } from '@/server/auth-guard';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Nova loja' };

export default async function NewStorePage() {
  await requireAdminPage();
  return (
    <>
      <AdminPageHeader
        title='Nova loja'
        back={{ href: '/admin/lojas', label: 'Lojas' }}
      />
      <StoreForm
        store={{
          name: '',
          address: '',
          city: '',
          state: '',
          zip: null,
          phone: null,
          whatsapp: null,
          hours: null,
          image: null,
          mapUrl: null,
          active: true,
          sortOrder: 0,
        }}
      />
    </>
  );
}
