'use server';

import { APIError } from 'better-auth/api';
import type { Route } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import type { FormState } from '@/lib/validators/forms';
import { auth } from '@/server/auth';
import { isRateLimited } from '@/server/rate-limit';

const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
  next: z.string().optional(),
});

export async function signIn(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (await isRateLimited('login', 10)) {
    return {
      status: 'error',
      message: 'Muitas tentativas. Aguarde alguns minutos.',
    };
  }
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  const email =
    typeof formData.get('email') === 'string'
      ? String(formData.get('email'))
      : '';
  if (!parsed.success)
    return {
      status: 'error',
      message: 'Informe e-mail e senha.',
      values: { email },
    };

  try {
    await auth.api.signInEmail({
      body: { email: parsed.data.email, password: parsed.data.password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return {
        status: 'error',
        message: 'E-mail ou senha incorretos.',
        values: { email },
      };
    }
    throw error;
  }

  const next = parsed.data.next;
  redirect(
    next && next.startsWith('/admin') && !next.startsWith('//')
      ? (next as Route)
      : '/admin'
  );
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect('/admin/login');
}
