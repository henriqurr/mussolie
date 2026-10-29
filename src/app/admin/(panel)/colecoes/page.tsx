/* eslint-disable @next/next/no-img-element -- thumbnails may come from any admin-provided URL */
import Link from 'next/link';

import {
  AdminLinkButton,
  AdminPageHeader,
  Table,
  Td,
  Th,
} from '@/components/admin/ui';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListCollections } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Coleções' };

export default async function AdminCollectionsPage() {
  await requireAdminPage();
  const rows = await adminListCollections();

  return (
    <>
      <AdminPageHeader
        title='Coleções'
        actions={
          <AdminLinkButton href='/admin/colecoes/novo'>
            Nova coleção
          </AdminLinkButton>
        }
      />
      <Table>
        <thead>
          <tr>
            <Th className='w-16' />
            <Th>Nome</Th>
            <Th>Produtos</Th>
            <Th>Ordem</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id} className='hover:bg-areia/40'>
              <Td>
                {c.image ? (
                  <img
                    src={c.image}
                    alt=''
                    className='size-11 rounded object-cover'
                  />
                ) : (
                  <div className='size-11 rounded bg-areia' />
                )}
              </Td>
              <Td>
                <Link
                  href={`/admin/colecoes/${c.id}`}
                  className='font-medium hover:text-bordo'>
                  {c.name}
                </Link>
                <p className='text-xs text-fg-muted'>/colecoes/{c.slug}</p>
              </Td>
              <Td>{c.productCount}</Td>
              <Td>{c.sortOrder}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
