import { getSession, hasRole } from '@/server/auth-guard';
import { adminListSubscribers } from '@/server/queries/admin';

/** CSV export of newsletter subscribers (editors and admins only). */
export async function GET() {
  const session = await getSession();
  if (!session || !hasRole(session.user.role, 'editor')) {
    return new Response('Não autorizado', { status: 401 });
  }
  const rows = await adminListSubscribers();
  const csv = [
    'email,inscrito_em',
    ...rows.map((r) => `${r.email},${r.createdAt.toISOString()}`),
  ].join('\n');
  return new Response(`\uFEFF${csv}`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="newsletter-mussoi.csv"',
      'cache-control': 'no-store',
    },
  });
}
