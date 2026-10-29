'use client';

import { useActionState } from 'react';

import { FormFeedback, SubmitButton } from '@/components/admin/form-controls';
import { AdminField, AdminInput } from '@/components/admin/ui';
import { initialFormState } from '@/lib/validators/forms';
import { signIn } from '@/server/actions/admin/auth';

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signIn, initialFormState);
  return (
    <form action={action} className='flex flex-col gap-5'>
      {next ? <input type='hidden' name='next' value={next} /> : null}
      <AdminField label='E-mail' name='email'>
        <AdminInput
          name='email'
          type='email'
          autoComplete='username'
          required
          defaultValue={state.values?.email}
        />
      </AdminField>
      <AdminField label='Senha' name='password'>
        <AdminInput
          name='password'
          type='password'
          autoComplete='current-password'
          required
        />
      </AdminField>
      <FormFeedback state={state} />
      <SubmitButton pendingLabel='Entrando…'>Entrar</SubmitButton>
    </form>
  );
}
