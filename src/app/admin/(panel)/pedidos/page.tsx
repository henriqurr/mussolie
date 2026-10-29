import Link from 'next/link';

import { ORDER_STATUS, toOptions } from '@/components/admin/status';
import { StatusTabs } from '@/components/admin/status-tabs';
import {
  AdminPageHeader,
  EmptyState,
  StatusBadge,
  Table,
  Td,
  Th,
} from '@/components/admin/ui';
import { formatDateTime, formatPrice } from '@/lib/format';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListOrders } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Pedidos' };

export default async function OrdersPage({
  searchParams,
}: PageProps<'/admin/pedidos'>) {
  await requireAdminPage();
  const { status } = await searchParams;
  const current = typeof status === 'string' ? status : '';
  const rows = await adminListOrders(current);

  return (
    <>
      <AdminPageHeader title='Pedidos' description='Compras feitas no site.' />
      <StatusTabs
        base='/admin/pedidos'
        current={current}
        options={toOptions(ORDER_STATUS)}
      />
      {rows.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Pedido</Th>
              <Th>Cliente</Th>
              <Th>Data</Th>
              <Th>Pagamento</Th>
              <Th>Total</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className='hover:bg-areia/40'>
                <Td>
                  <Link
                    href={`/admin/pedidos/${o.id}`}
                    className='font-medium hover:text-bordo'>
                    #{o.number}
                  </Link>
                </Td>
                <Td>
                  {o.customerName}
                  <p className='text-xs text-fg-muted'>{o.customerEmail}</p>
                </Td>
                <Td className='text-fg-muted'>{formatDateTime(o.createdAt)}</Td>
                <Td>{o.paymentMethod === 'pix' ? 'Pix' : 'Cartão'}</Td>
                <Td>{formatPrice(o.totalCents)}</Td>
                <Td>
                  <StatusBadge tone={ORDER_STATUS[o.status].tone}>
                    {ORDER_STATUS[o.status].label}
                  </StatusBadge>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState>
          Nenhum pedido {current ? 'com esse status' : 'ainda'}.
        </EmptyState>
      )}
    </>
  );
}
