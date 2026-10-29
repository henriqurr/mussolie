/* eslint-disable @next/next/no-img-element -- thumbnails may come from any admin-provided URL */
import Form from 'next/form';
import Link from 'next/link';

import {
  AdminInput,
  AdminLinkButton,
  AdminPageHeader,
  AdminSelect,
  EmptyState,
  StatusBadge,
  Table,
  Td,
  Th,
  adminButton,
} from '@/components/admin/ui';
import { PriceMode, PublishStatus } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListProducts, adminProductOptions } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Produtos' };

export default async function AdminProductsPage({
  searchParams,
}: PageProps<'/admin/produtos'>) {
  await requireAdminPage();
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const status = typeof params.status === 'string' ? params.status : '';
  const categoryId = Number(params.categoria) || undefined;

  const [list, options] = await Promise.all([
    adminListProducts({ q, status, categoryId }),
    adminProductOptions(),
  ]);

  return (
    <>
      <AdminPageHeader
        title='Produtos'
        description={`${list.length} ${list.length === 1 ? 'produto' : 'produtos'}`}
        actions={
          <AdminLinkButton href='/admin/produtos/novo'>
            Novo produto
          </AdminLinkButton>
        }
      />
      <Form action='/admin/produtos' className='mb-4 flex flex-wrap gap-2'>
        <AdminInput
          name='q'
          defaultValue={q}
          placeholder='Buscar por nome ou código'
          className='max-w-xs'
          aria-label='Buscar'
        />
        <AdminSelect
          name='categoria'
          defaultValue={categoryId ?? ''}
          className='max-w-52'
          aria-label='Categoria'>
          <option value=''>Todas as categorias</option>
          {options.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          name='status'
          defaultValue={status}
          className='max-w-40'
          aria-label='Status'>
          <option value=''>Todos</option>
          <option value={PublishStatus.Published}>Publicados</option>
          <option value={PublishStatus.Draft}>Rascunhos</option>
        </AdminSelect>
        <button type='submit' className={adminButton('secondary')}>
          Filtrar
        </button>
      </Form>

      {list.length ? (
        <Table>
          <thead>
            <tr>
              <Th className='w-16' />
              <Th>Produto</Th>
              <Th>Categoria</Th>
              <Th>Preço a partir de</Th>
              <Th>Estoque</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const prices = p.variants.map((v) => v.priceCents);
              const stock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className='hover:bg-areia/40'>
                  <Td>
                    {p.images[0] ? (
                      <img
                        src={p.images[0].url}
                        alt=''
                        className='size-11 rounded object-cover'
                      />
                    ) : (
                      <div className='size-11 rounded bg-areia' />
                    )}
                  </Td>
                  <Td>
                    <Link
                      href={`/admin/produtos/${p.id}`}
                      className='font-medium hover:text-bordo'>
                      {p.name}
                    </Link>
                    <p className='text-xs text-fg-muted'>{p.sku}</p>
                  </Td>
                  <Td>{p.category.name}</Td>
                  <Td>
                    {p.priceMode === PriceMode.OnRequest ? (
                      <span className='text-fg-muted'>Sob consulta</span>
                    ) : prices.length ? (
                      formatPrice(Math.min(...prices))
                    ) : (
                      '—'
                    )}
                  </Td>
                  <Td>
                    {p.sellOnline ? (
                      stock
                    ) : (
                      <span className='text-fg-muted'>Não vende on-line</span>
                    )}
                  </Td>
                  <Td>
                    <StatusBadge
                      tone={
                        p.status === PublishStatus.Published
                          ? 'success'
                          : 'neutral'
                      }>
                      {p.status === PublishStatus.Published
                        ? 'Publicado'
                        : 'Rascunho'}
                    </StatusBadge>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState>Nenhum produto encontrado.</EmptyState>
      )}
    </>
  );
}
