import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { hasRole, type Role } from '@/lib/roles';

import { auth } from './auth';

export { hasRole, type Role };

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** For admin pages and layouts: redirects to the login page when not signed in. */
export async function requireAdminPage(required: Role = 'editor') {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  if (!hasRole(session.user.role, required)) redirect('/admin');
  return session;
}

export class AuthorizationError extends Error {}

/** For Server Actions: throws instead of redirecting, so callers can report the error. */
export async function requireRole(required: Role = 'editor') {
  const session = await getSession();
  if (!session)
    throw new AuthorizationError('Sua sessão expirou. Entre novamente.');
  if (!hasRole(session.user.role, required)) {
    throw new AuthorizationError('Você não tem permissão para esta ação.');
  }
  return session;
}
