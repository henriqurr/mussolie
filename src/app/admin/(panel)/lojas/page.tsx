import Link from 'next/link';

import {
  AdminLinkButton,
  AdminPageHeader,
  EmptyState,
  StatusBadge,
  Table,
  Td,
  Th,
} from '@/components/admin/ui';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListStores } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Lojas' };

export default async function AdminStoresPage() {
  await requireAdminPage();
  const rows = await adminListStores();

  return (
    <>
      <AdminPageHeader
        title='Lojas'
        description='Aparecem na página de lojas e na escolha de local do agendamento.'
        actions={
          <AdminLinkButton href='/admin/lojas/nova'>Nova loja</AdminLinkButton>
        }
      />
      {rows.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Nome</Th>
              <Th>Cidade</Th>
              <Th>Telefone</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className='hover:bg-areia/40'>
                <Td>
                  <Link
                    href={`/admin/lojas/${s.id}`}
                    className='font-medium hover:text-bordo'>
                    {s.name}
                  </Link>
                  <p className='text-xs text-fg-muted'>{s.address}</p>
                </Td>
                <Td>
                  {s.city} - {s.state}
                </Td>
                <Td>{s.phone}</Td>
                <Td>
                  {s.active ? (
                    <StatusBadge tone='success'>Visível</StatusBadge>
                  ) : (
                    <StatusBadge>Oculta</StatusBadge>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState>Nenhuma loja cadastrada.</EmptyState>
      )}
    </>
  );
}
