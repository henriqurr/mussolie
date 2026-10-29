import { notFound } from 'next/navigation';

import { HomeSectionEditor } from '@/components/admin/home-section-editor';
import { AdminPageHeader } from '@/components/admin/ui';
import { HOME_SECTION_LABELS, isHomeSectionType } from '@/lib/validators/home';
import { requireAdminPage } from '@/server/auth-guard';
import { adminGetHomeSection } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Editar seção' };

export default async function EditHomeSectionPage({
  params,
}: PageProps<'/admin/home/[id]'>) {
  await requireAdminPage();
  const { id } = await params;
  const section = await adminGetHomeSection(Number(id));
  if (!section || !isHomeSectionType(section.type)) notFound();

  return (
    <>
      <AdminPageHeader
        title={section.title}
        description={HOME_SECTION_LABELS[section.type]}
        back={{ href: '/admin/home', label: 'Página inicial' }}
      />
      <HomeSectionEditor
        id={section.id}
        type={section.type}
        active={section.active}
        data={section.data}
      />
    </>
  );
}
