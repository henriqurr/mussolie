import { ConfirmActionButton } from '@/components/admin/form-controls';
import {
  AdminPageHeader,
  EmptyState,
  StatusBadge,
  adminButton,
} from '@/components/admin/ui';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { deleteMessage, setMessageRead } from '@/server/actions/admin/inbox';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListMessages } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Mensagens' };

export default async function MessagesPage() {
  await requireAdminPage();
  const rows = await adminListMessages();

  return (
    <>
      <AdminPageHeader
        title='Mensagens'
        description='Contatos enviados pela página Fale com um consultor.'
      />
      {rows.length ? (
        <ul className='flex flex-col gap-3'>
          {rows.map((m) => (
            <li
              key={m.id}
              className={cn(
                'rounded-lg border bg-white p-5',
                m.read ? 'border-line' : 'border-espresso'
              )}>
              <div className='flex flex-wrap items-start justify-between gap-3'>
                <div>
                  <p className='font-medium'>
                    {m.name}{' '}
                    {!m.read ? (
                      <StatusBadge tone='warning'>Nova</StatusBadge>
                    ) : null}
                  </p>
                  <p className='text-xs text-fg-muted'>
                    <a
                      href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                      className='hover:text-fg'>
                      {m.email}
                    </a>
                    {m.phone ? `, ${m.phone}` : ''}
                  </p>
                </div>
                <div className='text-right text-xs text-fg-muted'>
                  <p>{m.subject}</p>
                  <p>{formatDateTime(m.createdAt)}</p>
                </div>
              </div>
              <p className='mt-3 text-sm whitespace-pre-line'>{m.message}</p>
              <div className='mt-4 flex gap-2'>
                <form action={setMessageRead}>
                  <input type='hidden' name='id' value={m.id} />
                  <input type='hidden' name='read' value={String(!m.read)} />
                  <button type='submit' className={adminButton('secondary')}>
                    {m.read ? 'Marcar como não lida' : 'Marcar como lida'}
                  </button>
                </form>
                <ConfirmActionButton
                  action={deleteMessage}
                  fields={{ id: m.id }}
                  confirmMessage='Excluir esta mensagem?'>
                  Excluir
                </ConfirmActionButton>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState>Nenhuma mensagem ainda.</EmptyState>
      )}
    </>
  );
}
