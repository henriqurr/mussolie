'use server';

import { and, count, eq, ne } from 'drizzle-orm';
import { refresh } from 'next/cache';
import { z } from 'zod';

import { userSchema } from '@/lib/validators/admin';
import {
  formDataToObject,
  formValues,
  validationError,
  type FormState,
} from '@/lib/validators/forms';
import { runAdminAction } from '@/server/admin-action';
import { requireRole } from '@/server/auth-guard';
import { db } from '@/server/db/client';
import { session as sessionTable, user } from '@/server/db/schema';
import { createCredentialUser, setCredentialPassword } from '@/server/db/users';

export async function createUser(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const values = formValues(formData, ['password']);
  return runAdminAction('admin', values, async () => {
    const parsed = userSchema.safeParse(formDataToObject(formData));
    if (!parsed.success)
      return validationError(parsed.error, undefined, values);
    const result = await createCredentialUser(db, parsed.data);
    if (!result.created)
      return {
        status: 'error',
        message: 'Já existe um usuário com esse e-mail.',
        values,
      };
    refresh();
    return {
      status: 'success',
      message: `Usuário ${parsed.data.email} criado.`,
    };
  });
}

export async function resetUserPassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  return runAdminAction('admin', undefined, async () => {
    const parsed = z
      .object({
        id: z.string().min(1),
        password: z
          .string()
          .min(8, 'A senha precisa de pelo menos 8 caracteres'),
      })
      .safeParse(formDataToObject(formData));
    if (!parsed.success) return validationError(parsed.error);
    await setCredentialPassword(db, parsed.data.id, parsed.data.password);
    await db
      .delete(sessionTable)
      .where(eq(sessionTable.userId, parsed.data.id));
    return {
      status: 'success',
      message: 'Senha alterada. A pessoa precisa entrar novamente.',
    };
  });
}

export async function deleteUser(formData: FormData) {
  const current = await requireRole('admin');
  const id = String(formData.get('id'));
  if (id === current.user.id) return;
  const [{ value: otherAdmins }] = await db
    .select({ value: count() })
    .from(user)
    .where(and(eq(user.role, 'admin'), ne(user.id, id)));
  if (otherAdmins === 0) return;
  await db.delete(user).where(eq(user.id, id));
  refresh();
}
