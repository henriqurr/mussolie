import 'server-only';
import { and, asc, eq } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';

import { PublishStatus } from '@/lib/catalog';
import {
  homeSectionSchemas,
  isHomeSectionType,
  type HomeSection,
} from '@/lib/validators/home';
import {
  settingsSchemas,
  type SettingsKey,
  type SettingsValue,
} from '@/lib/validators/settings';
import { db } from '@/server/db/client';
import { homeSections, pages, settings, stores } from '@/server/db/schema';

import { TAGS } from './tags';

/** Active home sections in order. Rows whose data no longer validates are skipped. */
export async function getHomeSections(): Promise<HomeSection[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.home);

  const rows = await db
    .select()
    .from(homeSections)
    .where(eq(homeSections.active, true))
    .orderBy(asc(homeSections.sortOrder));

  return rows.flatMap((row) => {
    if (!isHomeSectionType(row.type)) return [];
    const parsed = homeSectionSchemas[row.type].safeParse(row.data);
    if (!parsed.success) {
      console.warn(
        `Home section "${row.key}" has invalid data`,
        parsed.error.issues
      );
      return [];
    }
    return [
      {
        id: row.id,
        key: row.key,
        type: row.type,
        data: parsed.data,
      } as HomeSection,
    ];
  });
}

export async function getPage(slug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.pages, TAGS.page(slug));

  const [row] = await db
    .select()
    .from(pages)
    .where(
      and(eq(pages.slug, slug), eq(pages.status, PublishStatus.Published))
    );
  return row ?? null;
}

export async function getFooterPages() {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.pages);

  return db
    .select({ slug: pages.slug, title: pages.title })
    .from(pages)
    .where(
      and(
        eq(pages.showInFooter, true),
        eq(pages.status, PublishStatus.Published)
      )
    )
    .orderBy(asc(pages.id));
}

export async function listPublishedPages() {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.pages);

  return db
    .select({ slug: pages.slug, updatedAt: pages.updatedAt })
    .from(pages)
    .where(eq(pages.status, PublishStatus.Published));
}

export async function getStores() {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.stores);

  return db
    .select()
    .from(stores)
    .where(eq(stores.active, true))
    .orderBy(asc(stores.sortOrder));
}

export async function getSettings<K extends SettingsKey>(
  key: K
): Promise<SettingsValue<K>> {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.settings);

  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  const schema = settingsSchemas[key];
  const parsed = schema.safeParse(row?.value ?? {});
  return (parsed.success ? parsed.data : schema.parse({})) as SettingsValue<K>;
}
