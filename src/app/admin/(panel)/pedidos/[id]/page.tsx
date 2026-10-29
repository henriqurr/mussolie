/* eslint-disable @next/next/no-img-element -- item snapshots keep whatever image URL the product had */
import { notFound } from 'next/navigation';

import { AutoSubmitSelect } from '@/components/admin/form-controls';
import { ORDER_STATUS, toOptions } from '@/components/admin/status';
import { AdminPageHeader, Card, StatusBadge } from '@/components/admin/ui';
import { formatDateTime, formatPrice } from '@/lib/format';
import { updateOrderStatus } from '@/server/actions/admin/inbox';
import { requireAdminPage } from '@/server/auth-guard';
import { adminGetOrder } from '@/server/queries/admin';
import { PaymentStatus } from '@/server/services/payment/types';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Pedido' };

const SHIPPING_LABELS: Record<string, string> = {
  padrao: 'Entrega segura',
  expresso: 'Entrega expressa',
  retirada: 'Retirada no ateliê',
};

export default async function OrderDetailPage({
  params,
}: PageProps<'/admin/pedidos/[id]'>) {
  await requireAdminPage();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const order = await adminGetOrder(id);
  if (!order) notFound();
  const a = order.address;

  return (
    <>
      <AdminPageHeader
        title={`Pedido #${order.number}`}
        description={formatDateTime(order.createdAt)}
        back={{ href: '/admin/pedidos', label: 'Pedidos' }}
        actions={
          <AutoSubmitSelect
            action={updateOrderStatus}
            name='status'
            defaultValue={order.status}
            hidden={{ id: order.id }}
            options={toOptions(ORDER_STATUS)}
          />
        }
      />
      <div className='grid gap-6 lg:grid-cols-[1fr_320px]'>
        <Card title='Itens'>
          <ul className='divide-y divide-line'>
            {order.items.map((item) => (
              <li
                key={item.id}
                className='flex items-center gap-4 py-3 text-sm'>
                {item.image ? (
                  <img
                    src={item.image}
                    alt=''
                    className='size-12 rounded object-cover'
                  />
                ) : (
                  <div className='size-12 rounded bg-areia' />
                )}
                <div className='flex-1'>
                  <p className='font-medium'>{item.name}</p>
                  <p className='text-xs text-fg-muted'>
                    {item.sku}
                    {item.description ? `, ${item.description}` : ''}
                  </p>
                </div>
                <p>
                  {item.quantity}x {formatPrice(item.unitPriceCents)}
                </p>
              </li>
            ))}
          </ul>
          <dl className='mt-4 space-y-1 border-t border-line pt-4 text-sm'>
            <div className='flex justify-between'>
              <dt className='text-fg-muted'>Subtotal</dt>
              <dd>{formatPrice(order.subtotalCents)}</dd>
            </div>
            <div className='flex justify-between'>
              <dt className='text-fg-muted'>
                {SHIPPING_LABELS[order.shippingMethod] ?? order.shippingMethod}
              </dt>
              <dd>
                {order.shippingCents
                  ? formatPrice(order.shippingCents)
                  : 'Grátis'}
              </dd>
            </div>
            <div className='flex justify-between font-medium'>
              <dt>Total</dt>
              <dd>{formatPrice(order.totalCents)}</dd>
            </div>
          </dl>
        </Card>
        <div className='flex flex-col gap-6'>
          <Card title='Cliente'>
            <div className='space-y-1 text-sm'>
              <p className='font-medium'>{order.customerName}</p>
              <p>{order.customerEmail}</p>
              <p>{order.customerPhone}</p>
              <p className='text-fg-muted'>
                Documento: {order.customerDocument}
              </p>
            </div>
          </Card>
          <Card title='Entrega'>
            <p className='text-sm'>
              {a.street}, {a.number}
              {a.complement ? `, ${a.complement}` : ''}
              <br />
              {a.district}, {a.city} - {a.state}
              <br />
              CEP {a.zip}
            </p>
          </Card>
          <Card title='Pagamentos'>
            <ul className='space-y-3 text-sm'>
              {order.payments.map((p) => (
                <li
                  key={p.id}
                  className='flex items-center justify-between gap-2'>
                  <span>
                    {p.method === 'pix' ? 'Pix' : 'Cartão'} ({p.provider})
                    <span className='block text-xs text-fg-muted'>
                      {formatDateTime(p.createdAt)}
                    </span>
                  </span>
                  <StatusBadge
                    tone={
                      p.status === PaymentStatus.Approved
                        ? 'success'
                        : p.status === PaymentStatus.Declined
                          ? 'danger'
                          : 'warning'
                    }>
                    {p.status}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
