import type { Route } from 'next';
import Link from 'next/link';

import { ORDER_STATUS, APPOINTMENT_STATUS } from '@/components/admin/status';
import { AdminPageHeader, Card, StatusBadge } from '@/components/admin/ui';
import { formatDateTime, formatPrice } from '@/lib/format';
import { requireAdminPage } from '@/server/auth-guard';
import { getDashboardStats } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export default async function DashboardPage() {
  const session = await requireAdminPage();
  const stats = await getDashboardStats();

  const tiles: { label: string; value: string | number; href: Route }[] = [
    {
      label: 'Agendamentos novos',
      value: stats.newAppointments,
      href: '/admin/agendamentos?status=new',
    },
    {
      label: 'Mensagens não lidas',
      value: stats.unreadMessages,
      href: '/admin/mensagens',
    },
    {
      label: 'Pedidos pagos (30 dias)',
      value: stats.paidOrders,
      href: '/admin/pedidos?status=paid',
    },
    {
      label: 'Faturamento (30 dias)',
      value: formatPrice(stats.revenueCents),
      href: '/admin/pedidos',
    },
  ];

  return (
    <>
      <AdminPageHeader
        title={`Olá, ${session.user.name.split(' ')[0]}`}
        description={`${stats.productCount} produtos no catálogo.`}
      />
      <div className='mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {tiles.map((tile) => (
          <Link
            key={tile.label}
            href={tile.href}
            className='rounded-lg border border-line bg-white p-5 transition-colors hover:border-espresso'>
            <p className='text-xs text-fg-muted'>{tile.label}</p>
            <p className='mt-2 font-display text-3xl'>{tile.value}</p>
          </Link>
        ))}
      </div>
      <div className='grid gap-6 lg:grid-cols-2'>
        <Card title='Últimos agendamentos'>
          {stats.recentAppointments.length ? (
            <ul className='divide-y divide-line text-sm'>
              {stats.recentAppointments.map((a) => (
                <li
                  key={a.id}
                  className='flex items-center justify-between gap-3 py-3'>
                  <div>
                    <p>{a.name}</p>
                    <p className='text-xs text-fg-muted'>
                      {a.preferredDate.split('-').reverse().join('/')}
                      {a.preferredTime ? `, ${a.preferredTime}` : ''}
                    </p>
                  </div>
                  <StatusBadge tone={APPOINTMENT_STATUS[a.status].tone}>
                    {APPOINTMENT_STATUS[a.status].label}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          ) : (
            <p className='text-sm text-fg-muted'>Nenhum agendamento ainda.</p>
          )}
        </Card>
        <Card title='Últimos pedidos'>
          {stats.recentOrders.length ? (
            <ul className='divide-y divide-line text-sm'>
              {stats.recentOrders.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/pedidos/${o.id}`}
                    className='flex items-center justify-between gap-3 py-3 hover:text-bordo'>
                    <div>
                      <p>
                        #{o.number} {o.customerName}
                      </p>
                      <p className='text-xs text-fg-muted'>
                        {formatDateTime(o.createdAt)}
                      </p>
                    </div>
                    <div className='flex items-center gap-3'>
                      <span>{formatPrice(o.totalCents)}</span>
                      <StatusBadge tone={ORDER_STATUS[o.status].tone}>
                        {ORDER_STATUS[o.status].label}
                      </StatusBadge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className='text-sm text-fg-muted'>Nenhum pedido ainda.</p>
          )}
        </Card>
      </div>
    </>
  );
}
