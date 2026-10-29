'use server';

import { asc, eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { slugify } from '@/lib/utils';
import { pageSchema, storeSchema } from '@/lib/validators/admin';
import {
  formDataToObject,
  formValues,
  validationError,
  type FormState,
} from '@/lib/validators/forms';
import { homeSectionSchemas, isHomeSectionType } from '@/lib/validators/home';
import { settingsSchemas, type SettingsKey } from '@/lib/validators/settings';
import { runAdminAction } from '@/server/admin-action';
import { requireRole } from '@/server/auth-guard';
import { db } from '@/server/db/client';
import { homeSections, pages, settings, stores } from '@/server/db/schema';
import { TAGS } from '@/server/queries/tags';

// Home sections -----------------------------------------------------------

export async function saveHomeSection(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  return runAdminAction('editor', undefined, async () => {
    const id = Number(formData.get('id'));
    const [section] = await db
      .select()
      .from(homeSections)
      .where(eq(homeSections.id, id));
    if (!section || !isHomeSectionType(section.type))
      return { status: 'error', message: 'Seção não encontrada.' };

    let raw: unknown;
    try {
      raw = JSON.parse(String(formData.get('data') ?? '{}'));
    } catch {
      return { status: 'error', message: 'Conteúdo inválido.' };
    }
    const parsed = homeSectionSchemas[section.type].safeParse(raw);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return {
        status: 'error',
        message: `Revise o campo ${issue.path.join(' › ')}: ${issue.message}`,
      };
    }

    await db
      .update(homeSections)
      .set({
        data: parsed.data as Record<string, unknown>,
        active: formData.get('active') === 'on',
      })
      .where(eq(homeSections.id, id));
    updateTag(TAGS.home);
    return {
      status: 'success',
      message: 'Seção publicada. A página inicial já foi atualizada.',
    };
  });
}

export async function toggleHomeSection(formData: FormData) {
  await requireRole('editor');
  const id = Number(formData.get('id'));
  const [section] = await db
    .select({ active: homeSections.active })
    .from(homeSections)
    .where(eq(homeSections.id, id));
  if (!section) return;
  await db
    .update(homeSections)
    .set({ active: !section.active })
    .where(eq(homeSections.id, id));
  updateTag(TAGS.home);
}

export async function moveHomeSection(formData: FormData) {
  await requireRole('editor');
  const id = Number(formData.get('id'));
  const direction = formData.get('direction') === 'up' ? -1 : 1;
  const rows = await db
    .select({ id: homeSections.id })
    .from(homeSections)
    .orderBy(asc(homeSections.sortOrder));
  const index = rows.findIndex((r) => r.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= rows.length) return;
  [rows[index], rows[target]] = [rows[target], rows[index]];
  for (const [order, row] of rows.entries()) {
    await db
      .update(homeSections)
      .set({ sortOrder: order })
      .where(eq(homeSections.id, row.id));
  }
  updateTag(TAGS.home);
}

// Pages -------------------------------------------------------------------

export async function savePage(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const values = formValues(formData);
  return runAdminAction('editor', values, async () => {
    const parsed = pageSchema.safeParse(formDataToObject(formData));
    if (!parsed.success)
      return validationError(parsed.error, undefined, values);
    const { id, ...input } = parsed.data;
    const data = { ...input, slug: input.slug || slugify(input.title) };

    let previousSlug: string | undefined;
    if (id) {
      const [existing] = await db
        .select({ slug: pages.slug })
        .from(pages)
        .where(eq(pages.id, id));
      previousSlug = existing?.slug;
      await db.update(pages).set(data).where(eq(pages.id, id));
    } else {
      await db.insert(pages).values(data);
    }
    updateTag(TAGS.pages);
    updateTag(TAGS.page(data.slug));
    if (previousSlug && previousSlug !== data.slug)
      updateTag(TAGS.page(previousSlug));
    if (!id) redirect('/admin/paginas');
    return { status: 'success', message: 'Página salva.' };
  });
}

export async function deletePage(formData: FormData) {
  await requireRole('editor');
  const [row] = await db
    .delete(pages)
    .where(eq(pages.id, Number(formData.get('id'))))
    .returning({ slug: pages.slug });
  updateTag(TAGS.pages);
  if (row) updateTag(TAGS.page(row.slug));
  redirect('/admin/paginas');
}

// Stores ------------------------------------------------------------------

export async function saveStore(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const values = formValues(formData);
  return runAdminAction('editor', values, async () => {
    const parsed = storeSchema.safeParse(formDataToObject(formData));
    if (!parsed.success)
      return validationError(parsed.error, undefined, values);
    const { id, ...data } = parsed.data;
    if (id)
      await db
        .update(stores)
        .set({ ...data, state: data.state.toUpperCase() })
        .where(eq(stores.id, id));
    else
      await db
        .insert(stores)
        .values({ ...data, state: data.state.toUpperCase() });
    updateTag(TAGS.stores);
    if (!id) redirect('/admin/lojas');
    return { status: 'success', message: 'Loja salva.' };
  });
}

export async function deleteStore(formData: FormData) {
  await requireRole('editor');
  await db.delete(stores).where(eq(stores.id, Number(formData.get('id'))));
  updateTag(TAGS.stores);
  redirect('/admin/lojas');
}

// Settings ----------------------------------------------------------------

const settingsKey = z.enum(
  Object.keys(settingsSchemas) as [SettingsKey, ...SettingsKey[]]
);

export async function saveSettings(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const values = formValues(formData, ['secretKey']);
  return runAdminAction('admin', values, async () => {
    const key = settingsKey.safeParse(formData.get('key'));
    if (!key.success)
      return { status: 'error', message: 'Configuração desconhecida.' };

    const raw = formDataToObject(formData);
    delete raw.key;
    // Unchecked checkboxes are absent from FormData; send them as false explicitly.
    for (const name of String(formData.get('_booleans') ?? '')
      .split(',')
      .filter(Boolean)) {
      raw[name] = formData.get(name) === 'on' ? 'true' : '';
    }
    delete raw._booleans;
    // Keep the stored secret when the field is left blank.
    if (key.data === 'payment' && !raw.secretKey) {
      const [current] = await db
        .select()
        .from(settings)
        .where(eq(settings.key, 'payment'));
      raw.secretKey = String(current?.value?.secretKey ?? '');
    }

    const parsed = settingsSchemas[key.data].safeParse(raw);
    if (!parsed.success)
      return validationError(parsed.error, undefined, values);

    await db
      .insert(settings)
      .values({ key: key.data, value: parsed.data as Record<string, unknown> })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value: parsed.data as Record<string, unknown> },
      });
    updateTag(TAGS.settings);
    return { status: 'success', message: 'Configurações salvas.' };
  });
}
