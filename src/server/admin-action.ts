import 'server-only';
import { unstable_rethrow } from 'next/navigation';

import type { FormState } from '@/lib/validators/forms';

import { AuthorizationError, requireRole, type Role } from './auth-guard';

/**
 * Wraps an admin form action: checks the role, converts authorization and
 * unique-constraint failures into a FormState, and lets redirects through.
 */
export async function runAdminAction(
  role: Role,
  values: Record<string, string> | undefined,
  fn: () => Promise<FormState>
): Promise<FormState> {
  try {
    await requireRole(role);
    return await fn();
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AuthorizationError)
      return { status: 'error', message: error.message, values };
    const code =
      (error as { cause?: { code?: string }; code?: string }).cause?.code ??
      (error as { code?: string }).code;
    if (code === '23505') {
      return {
        status: 'error',
        message: 'Já existe um registro com esse endereço (slug) ou código.',
        values,
      };
    }
    if (code === '23503') {
      return {
        status: 'error',
        message: 'Este registro está em uso e não pode ser removido.',
        values,
      };
    }
    console.error(error);
    return {
      status: 'error',
      message: 'Não foi possível salvar. Tente novamente.',
      values,
    };
  }
}
