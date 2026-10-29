import { hashPassword } from 'better-auth/crypto';
import { eq } from 'drizzle-orm';

import type { Database } from './create';
import { account, user } from './schema';

/**
 * Creates an email/password user the way Better Auth stores it
 * (a `user` row plus a `credential` account holding the password hash).
 */
export async function createCredentialUser(
  db: Database,
  input: {
    name: string;
    email: string;
    password: string;
    role: 'admin' | 'editor';
  }
) {
  const email = input.email.trim().toLowerCase();
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email));
  if (existing) return { id: existing.id, created: false };

  const id = crypto.randomUUID();
  await db.insert(user).values({
    id,
    name: input.name,
    email,
    emailVerified: true,
    role: input.role,
  });
  await db.insert(account).values({
    id: crypto.randomUUID(),
    accountId: id,
    providerId: 'credential',
    userId: id,
    password: await hashPassword(input.password),
  });
  return { id, created: true };
}

export async function setCredentialPassword(
  db: Database,
  userId: string,
  password: string
) {
  await db
    .update(account)
    .set({ password: await hashPassword(password), updatedAt: new Date() })
    .where(eq(account.userId, userId));
}
