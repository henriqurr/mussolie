import Link from 'next/link';

import {
  AdminLinkButton,
  AdminPageHeader,
  StatusBadge,
  Table,
  Td,
  Th,
} from '@/components/admin/ui';
import { PublishStatus } from '@/lib/catalog';
import { formatDateTime } from '@/lib/format';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListPages } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Páginas' };

export default async function AdminPagesPage() {
  await requireAdminPage();
  const rows = await adminListPages();

  return (
    <>
      <AdminPageHeader
        title='Páginas'
        description='Institucionais, políticas e conteúdos do Padrão Mussoi.'
        actions={
          <AdminLinkButton href='/admin/paginas/nova'>
            Nova página
          </AdminLinkButton>
        }
      />
      <Table>
        <thead>
          <tr>
            <Th>Título</Th>
            <Th>Status</Th>
            <Th>Rodapé</Th>
            <Th>Atualizada</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className='hover:bg-areia/40'>
              <Td>
                <Link
                  href={`/admin/paginas/${p.id}`}
                  className='font-medium hover:text-bordo'>
                  {p.title}
                </Link>
                <p className='text-xs text-fg-muted'>/p/{p.slug}</p>
              </Td>
              <Td>
                <StatusBadge
                  tone={
                    p.status === PublishStatus.Published ? 'success' : 'neutral'
                  }>
                  {p.status === PublishStatus.Published
                    ? 'Publicada'
                    : 'Rascunho'}
                </StatusBadge>
              </Td>
              <Td>{p.showInFooter ? 'Sim' : 'Não'}</Td>
              <Td className='text-fg-muted'>{formatDateTime(p.updatedAt)}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
