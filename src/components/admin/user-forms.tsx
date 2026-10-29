'use client';

import { useActionState, useState } from 'react';

import { initialFormState } from '@/lib/validators/forms';
import { createUser, resetUserPassword } from '@/server/actions/admin/users';

import {
  AdminForm,
  FormFeedback,
  SubmitButton,
  submittedValues,
} from './form-controls';
import { AdminField, AdminInput, AdminSelect, adminButton } from './ui';

export function CreateUserForm() {
  const [state, action] = useActionState(createUser, initialFormState);
  const errors = state.fieldErrors ?? {};
  const { val } = submittedValues(state);

  return (
    <AdminForm action={action} className='grid gap-4 sm:grid-cols-2'>
      <AdminField label='Nome' name='name' error={errors.name}>
        <AdminInput
          name='name'
          defaultValue={val('name', '')}
          required
          error={errors.name}
        />
      </AdminField>
      <AdminField label='E-mail' name='email' error={errors.email}>
        <AdminInput
          name='email'
          type='email'
          defaultValue={val('email', '')}
          required
          error={errors.email}
        />
      </AdminField>
      <AdminField
        label='Senha inicial'
        name='password'
        error={errors.password}
        hint='Mínimo de 8 caracteres. Compartilhe por um canal seguro.'>
        <AdminInput
          name='password'
          type='password'
          autoComplete='new-password'
          required
          minLength={8}
          error={errors.password}
        />
      </AdminField>
      <AdminField label='Permissão' name='role'>
        <AdminSelect name='role' defaultValue={val('role', 'editor')}>
          <option value='editor'>Editor (conteúdo e atendimento)</option>
          <option value='admin'>
            Administrador (tudo, incluindo usuários e configurações)
          </option>
        </AdminSelect>
      </AdminField>
      <div className='flex flex-col gap-3 sm:col-span-2'>
        <FormFeedback state={state} />
        <div>
          <SubmitButton pendingLabel='Criando…'>Criar usuário</SubmitButton>
        </div>
      </div>
    </AdminForm>
  );
}

export function ResetPasswordForm({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(resetUserPassword, initialFormState);

  if (!open) {
    return (
      <button
        type='button'
        onClick={() => setOpen(true)}
        className={adminButton('ghost')}>
        Trocar senha
      </button>
    );
  }
  return (
    <AdminForm action={action} className='flex flex-wrap items-center gap-2'>
      <input type='hidden' name='id' value={userId} />
      <AdminInput
        name='password'
        type='password'
        autoComplete='new-password'
        placeholder='Nova senha'
        aria-label='Nova senha'
        className='h-9 w-44'
        required
        minLength={8}
      />
      <SubmitButton pendingLabel='Salvando…'>Salvar</SubmitButton>
      <button
        type='button'
        onClick={() => setOpen(false)}
        className={adminButton('ghost')}>
        Cancelar
      </button>
      <div className='basis-full'>
        <FormFeedback state={state} />
      </div>
    </AdminForm>
  );
}
