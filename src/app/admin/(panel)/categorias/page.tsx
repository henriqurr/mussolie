/* eslint-disable @next/next/no-img-element -- thumbnails may come from any admin-provided URL */
import Link from 'next/link';

import {
  AdminLinkButton,
  AdminPageHeader,
  StatusBadge,
  Table,
  Td,
  Th,
} from '@/components/admin/ui';
import { CategoryGroup } from '@/lib/catalog';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListCategories } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Categorias' };

export default async function AdminCategoriesPage() {
  await requireAdminPage();
  const rows = await adminListCategories();

  return (
    <>
      <AdminPageHeader
        title='Categorias'
        description='Cada categoria tem sua página de listagem e aparece no menu.'
        actions={
          <AdminLinkButton href='/admin/categorias/novo'>
            Nova categoria
          </AdminLinkButton>
        }
      />
      <Table>
        <thead>
          <tr>
            <Th className='w-16' />
            <Th>Nome</Th>
            <Th>Grupo</Th>
            <Th>Produtos</Th>
            <Th>Menu</Th>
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
                  href={`/admin/categorias/${c.id}`}
                  className='font-medium hover:text-bordo'>
                  {c.name}
                </Link>
                <p className='text-xs text-fg-muted'>/{c.slug}</p>
              </Td>
              <Td>{c.group === CategoryGroup.Bridal ? 'Noivas' : 'Joias'}</Td>
              <Td>{c.productCount}</Td>
              <Td>
                {c.showInMenu ? (
                  <StatusBadge tone='success'>Visível</StatusBadge>
                ) : (
                  <StatusBadge>Oculta</StatusBadge>
                )}
              </Td>
              <Td>{c.sortOrder}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
