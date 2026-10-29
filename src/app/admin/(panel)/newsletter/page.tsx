import { ConfirmActionButton } from '@/components/admin/form-controls';
import {
  AdminPageHeader,
  EmptyState,
  Table,
  Td,
  Th,
  adminButton,
} from '@/components/admin/ui';
import { formatDateTime } from '@/lib/format';
import { deleteSubscriber } from '@/server/actions/admin/inbox';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListSubscribers } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Newsletter' };

export default async function NewsletterPage() {
  await requireAdminPage();
  const rows = await adminListSubscribers();

  return (
    <>
      <AdminPageHeader
        title='Newsletter'
        description={`${rows.length} ${rows.length === 1 ? 'inscrito' : 'inscritos'}.`}
        actions={
          rows.length ? (
            // Plain anchor: a file download, not a page navigation.
            <a
              href='/admin/newsletter.csv'
              className={adminButton('secondary')}>
              Exportar CSV
            </a>
          ) : null
        }
      />
      {rows.length ? (
        <Table>
          <thead>
            <tr>
              <Th>E-mail</Th>
              <Th>Inscrito em</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <Td>{r.email}</Td>
                <Td className='text-fg-muted'>{formatDateTime(r.createdAt)}</Td>
                <Td className='text-right'>
                  <ConfirmActionButton
                    action={deleteSubscriber}
                    fields={{ id: r.id }}
                    confirmMessage={`Remover ${r.email} da lista?`}>
                    Remover
                  </ConfirmActionButton>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState>
          Ninguém se inscreveu ainda. O formulário fica no rodapé do site.
        </EmptyState>
      )}
    </>
  );
}
