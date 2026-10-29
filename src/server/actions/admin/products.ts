'use server';

import { and, eq, inArray, notInArray } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

import { PublishStatus } from '@/lib/catalog';
import { slugify } from '@/lib/utils';
import { productSchema } from '@/lib/validators/admin';
import {
  formDataToObject,
  formValues,
  validationError,
  type FormState,
} from '@/lib/validators/forms';
import { runAdminAction } from '@/server/admin-action';
import { requireRole } from '@/server/auth-guard';
import { db } from '@/server/db/client';
import {
  productImages,
  productRelations,
  products,
  productVariants,
} from '@/server/db/schema';
import { TAGS } from '@/server/queries/tags';

function invalidateProduct(slug?: string) {
  updateTag(TAGS.products);
  if (slug) updateTag(TAGS.product(slug));
}

export async function saveProduct(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const values = formValues(formData);
  return runAdminAction('editor', values, async () => {
    const parsed = productSchema.safeParse({
      ...formDataToObject(formData),
      shapes: formData.getAll('shapes'),
      matching: formData.getAll('matching'),
      completeLook: formData.getAll('completeLook'),
      related: formData.getAll('related'),
    });
    if (!parsed.success)
      return validationError(parsed.error, undefined, values);
    const input = parsed.data;

    const slug = input.slug || slugify(`${input.name}-${input.sku}`);
    const variants = input.variants.map((v, index) => ({
      ...v,
      sortOrder: index,
    }));
    if (!variants.some((v) => v.isDefault)) variants[0].isDefault = true;

    const data = {
      slug,
      sku: input.sku,
      name: input.name,
      subtitle: input.subtitle,
      description: input.description,
      categoryId: input.categoryId,
      collectionId: input.collectionId,
      style: input.style,
      shapes: input.shapes,
      priceMode: input.priceMode,
      sellOnline: input.sellOnline,
      featured: input.featured,
      isNew: input.isNew,
      status: input.status,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
    };

    let productId = input.id;
    let previousSlug: string | undefined;
    if (productId) {
      const [existing] = await db
        .select({ slug: products.slug })
        .from(products)
        .where(eq(products.id, productId));
      if (!existing)
        return { status: 'error', message: 'Produto não encontrado.', values };
      previousSlug = existing.slug;
      await db.update(products).set(data).where(eq(products.id, productId));
    } else {
      const [created] = await db
        .insert(products)
        .values(data)
        .returning({ id: products.id });
      productId = created.id;
    }

    if (!productId) {
      return {
        status: 'error',
        message: 'Não foi possível salvar o produto.',
        values,
      };
    }

    // Variants: update the ones that still exist (keeps cart references), insert new, delete removed.
    const keptIds = variants.flatMap((v) => (v.id ? [v.id] : []));
    await db
      .delete(productVariants)
      .where(
        keptIds.length
          ? and(
              eq(productVariants.productId, productId),
              notInArray(productVariants.id, keptIds)
            )
          : eq(productVariants.productId, productId)
      );
    for (const { id, ...variant } of variants) {
      if (id) {
        await db
          .update(productVariants)
          .set(variant)
          .where(
            and(
              eq(productVariants.id, id),
              eq(productVariants.productId, productId)
            )
          );
      } else {
        await db.insert(productVariants).values({ ...variant, productId });
      }
    }

    await db
      .delete(productImages)
      .where(eq(productImages.productId, productId));
    if (input.images.length) {
      await db.insert(productImages).values(
        input.images.map((image, index) => ({
          productId,
          url: image.url,
          alt: image.alt || null,
          sortOrder: index,
        }))
      );
    }

    await db
      .delete(productRelations)
      .where(eq(productRelations.productId, productId));
    const relationRows = [
      ...input.matching.map((relatedId) => ({
        relatedId,
        kind: 'matching' as const,
      })),
      ...input.completeLook.map((relatedId) => ({
        relatedId,
        kind: 'complete_look' as const,
      })),
      ...input.related.map((relatedId) => ({
        relatedId,
        kind: 'related' as const,
      })),
    ]
      .filter((r) => r.relatedId !== productId)
      .map((r) => ({ ...r, productId }));
    if (relationRows.length)
      await db
        .insert(productRelations)
        .values(relationRows)
        .onConflictDoNothing();

    invalidateProduct(slug);
    if (previousSlug && previousSlug !== slug) invalidateProduct(previousSlug);

    if (!input.id) redirect(`/admin/produtos/${productId}?criado=1`);
    return { status: 'success', message: 'Produto salvo.' };
  });
}

export async function deleteProduct(formData: FormData) {
  await requireRole('editor');
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return;
  const [row] = await db
    .delete(products)
    .where(eq(products.id, id))
    .returning({ slug: products.slug });
  invalidateProduct(row?.slug);
  redirect('/admin/produtos');
}

export async function setProductsStatus(formData: FormData) {
  await requireRole('editor');
  const ids = formData.getAll('ids').map(Number).filter(Number.isInteger);
  const status =
    formData.get('status') === PublishStatus.Published
      ? PublishStatus.Published
      : PublishStatus.Draft;
  if (!ids.length) return;
  await db.update(products).set({ status }).where(inArray(products.id, ids));
  invalidateProduct();
}
