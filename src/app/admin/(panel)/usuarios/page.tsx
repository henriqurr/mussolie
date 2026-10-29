import { ConfirmActionButton } from '@/components/admin/form-controls';
import {
  AdminPageHeader,
  Card,
  StatusBadge,
  Table,
  Td,
  Th,
} from '@/components/admin/ui';
import {
  CreateUserForm,
  ResetPasswordForm,
} from '@/components/admin/user-forms';
import { formatDate } from '@/lib/format';
import { deleteUser } from '@/server/actions/admin/users';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListUsers } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Usuários' };

export default async function UsersPage() {
  const session = await requireAdminPage('admin');
  const rows = await adminListUsers();

  return (
    <>
      <AdminPageHeader
        title='Usuários'
        description='Quem pode entrar no painel.'
      />
      <div className='flex flex-col gap-6'>
        <Table>
          <thead>
            <tr>
              <Th>Nome</Th>
              <Th>Permissão</Th>
              <Th>Desde</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <Td>
                  <p className='font-medium'>
                    {u.name}{' '}
                    {u.id === session.user.id ? (
                      <span className='text-xs text-fg-muted'>(você)</span>
                    ) : null}
                  </p>
                  <p className='text-xs text-fg-muted'>{u.email}</p>
                </Td>
                <Td>
                  <StatusBadge
                    tone={u.role === 'admin' ? 'warning' : 'neutral'}>
                    {u.role === 'admin' ? 'Administrador' : 'Editor'}
                  </StatusBadge>
                </Td>
                <Td className='text-fg-muted'>{formatDate(u.createdAt)}</Td>
                <Td>
                  <div className='flex flex-wrap justify-end gap-1'>
                    <ResetPasswordForm userId={u.id} />
                    {u.id !== session.user.id ? (
                      <ConfirmActionButton
                        action={deleteUser}
                        fields={{ id: u.id }}
                        confirmMessage={`Remover o acesso de ${u.email}?`}>
                        Remover
                      </ConfirmActionButton>
                    ) : null}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
        <Card title='Novo usuário'>
          <CreateUserForm />
        </Card>
      </div>
    </>
  );
}
