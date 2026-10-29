'use server';

import { count, eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

import { slugify } from '@/lib/utils';
import { categorySchema, collectionSchema } from '@/lib/validators/admin';
import {
  formDataToObject,
  formValues,
  validationError,
  type FormState,
} from '@/lib/validators/forms';
import { runAdminAction } from '@/server/admin-action';
import { requireRole } from '@/server/auth-guard';
import { db } from '@/server/db/client';
import { categories, collections, products } from '@/server/db/schema';
import { TAGS } from '@/server/queries/tags';

function invalidateCatalog() {
  updateTag(TAGS.catalog);
  updateTag(TAGS.products);
  updateTag(TAGS.home);
}

export async function saveCategory(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const values = formValues(formData);
  return runAdminAction('editor', values, async () => {
    const parsed = categorySchema.safeParse(formDataToObject(formData));
    if (!parsed.success)
      return validationError(parsed.error, undefined, values);
    const { id, ...input } = parsed.data;
    const data = { ...input, slug: input.slug || slugify(input.name) };

    if (id) await db.update(categories).set(data).where(eq(categories.id, id));
    else await db.insert(categories).values(data);
    invalidateCatalog();
    if (!id) redirect('/admin/categorias');
    return { status: 'success', message: 'Categoria salva.' };
  });
}

/** Categories with products cannot be deleted (the UI hides the button; the FK enforces it). */
export async function deleteCategory(formData: FormData) {
  await requireRole('editor');
  const id = Number(formData.get('id'));
  const [{ value }] = await db
    .select({ value: count() })
    .from(products)
    .where(eq(products.categoryId, id));
  if (value > 0) return;
  await db.delete(categories).where(eq(categories.id, id));
  invalidateCatalog();
  redirect('/admin/categorias');
}

export async function saveCollection(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const values = formValues(formData);
  return runAdminAction('editor', values, async () => {
    const parsed = collectionSchema.safeParse(formDataToObject(formData));
    if (!parsed.success)
      return validationError(parsed.error, undefined, values);
    const { id, ...input } = parsed.data;
    const data = { ...input, slug: input.slug || slugify(input.name) };

    if (id)
      await db.update(collections).set(data).where(eq(collections.id, id));
    else await db.insert(collections).values(data);
    invalidateCatalog();
    if (!id) redirect('/admin/colecoes');
    return { status: 'success', message: 'Coleção salva.' };
  });
}

/** Products of a deleted collection simply lose the link (ON DELETE SET NULL). */
export async function deleteCollection(formData: FormData) {
  await requireRole('editor');
  await db
    .delete(collections)
    .where(eq(collections.id, Number(formData.get('id'))));
  invalidateCatalog();
  redirect('/admin/colecoes');
}
