'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useActionState, useState } from 'react';

import { Button, ButtonLink } from '@/components/ui/button';
import { format, messages } from '@/i18n';
import { metalOptions, PriceMode, shapeLabel } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import { initialFormState } from '@/lib/validators/forms';
import { addToCart } from '@/server/actions/cart';

import { WhatsappIcon } from '../icons';
import { ShapeIcon } from '../shape-icon';

type Variant = {
  id: number;
  metal: string;
  karat: string;
  width: string | null;
  priceCents: number;
  stock: number;
  isDefault: boolean;
};

export function ProductConfigurator({
  slug,
  name,
  variants,
  shapes,
  priceMode,
  sellOnline,
  isSetting,
  whatsapp,
}: {
  slug: string;
  name: string;
  variants: Variant[];
  shapes: string[];
  priceMode: PriceMode;
  sellOnline: boolean;
  /** Engagement settings: price covers the setting only, center stone chosen in store. */
  isSetting: boolean;
  whatsapp: string;
}) {
  const initial = variants.find((v) => v.isDefault) ?? variants[0];
  const [metal, setMetal] = useState(initial?.metal);
  const [width, setWidth] = useState(initial?.width ?? null);
  const [shape, setShape] = useState(shapes[0]);
  const [state, action, pending] = useActionState(addToCart, initialFormState);

  const metals = metalOptions().filter((m) =>
    variants.some((v) => v.metal === m.value)
  );
  const widths = [
    ...new Set(
      variants
        .filter((v) => v.metal === metal)
        .map((v) => v.width)
        .filter(Boolean)
    ),
  ] as string[];
  const selected =
    variants.find(
      (v) => v.metal === metal && (v.width ?? null) === (width ?? null)
    ) ??
    variants.find((v) => v.metal === metal) ??
    initial;

  const showPrice = priceMode === PriceMode.Display && selected;
  const canBuy =
    sellOnline &&
    priceMode === PriceMode.Display &&
    selected &&
    selected.stock > 0;
  const selectedMetalLabel = metals.find((m) => m.value === metal)?.label;

  const appointmentHref = `/agendamento?produto=${slug}` as Route;
  const whatsappText = encodeURIComponent(
    format(messages.product.whatsappText, {
      name,
      metal: selectedMetalLabel
        ? format(messages.product.whatsappMetal, { metal: selectedMetalLabel })
        : '',
      shape: shape
        ? format(messages.product.whatsappShape, { shape: shapeLabel(shape) })
        : '',
    })
  );

  return (
    <div className='flex flex-col gap-7'>
      <p className='text-xl'>
        {showPrice
          ? formatPrice(selected.priceCents)
          : messages.catalog.priceOnRequest}
        {showPrice && isSetting && (
          <span className='ml-1 align-top text-xs text-fg-muted'>*</span>
        )}
      </p>

      {shapes.length > 0 && (
        <fieldset>
          <legend className='mb-3 text-xs text-fg-muted'>
            {messages.product.stoneShape}{' '}
            <span className='text-fg'>{shapeLabel(shape)}</span>
          </legend>
          <div className='flex flex-wrap gap-2'>
            {shapes.map((s) => (
              <button
                key={s}
                type='button'
                aria-pressed={shape === s}
                onClick={() => setShape(s)}
                className={cn(
                  'flex w-18 flex-col items-center gap-1 border px-2 py-2 text-[11px] transition-colors',
                  shape === s
                    ? 'border-ink'
                    : 'border-line text-fg-muted hover:border-fg-muted'
                )}>
                <ShapeIcon shape={s} className='size-7' />
                {shapeLabel(s)}
              </button>
            ))}
          </div>
          {isSetting && (
            <p className='mt-2 text-xs text-fg-muted'>
              {messages.product.stoneNotIncluded}
            </p>
          )}
        </fieldset>
      )}

      <fieldset>
        <legend className='mb-3 text-xs text-fg-muted'>
          {messages.product.metal}{' '}
          <span className='text-fg'>
            {selectedMetalLabel} {selected?.karat}
          </span>
        </legend>
        <div className='flex gap-3'>
          {metals.map((m) => (
            <button
              key={m.value}
              type='button'
              aria-pressed={metal === m.value}
              aria-label={m.label}
              title={m.label}
              onClick={() => {
                setMetal(m.value);
                const sameWidth = variants.find(
                  (v) => v.metal === m.value && v.width === width
                );
                if (!sameWidth)
                  setWidth(
                    variants.find((v) => v.metal === m.value)?.width ?? null
                  );
              }}
              className={cn(
                'flex size-9 items-center justify-center rounded-full border transition-colors',
                metal === m.value
                  ? 'border-ink'
                  : 'border-transparent hover:border-line'
              )}>
              <span
                className='size-6 rounded-full border border-black/10'
                style={{ background: m.swatch }}
              />
            </button>
          ))}
        </div>
      </fieldset>

      {widths.length > 1 && (
        <fieldset>
          <legend className='mb-3 text-xs text-fg-muted'>
            {messages.product.width}
          </legend>
          <div className='flex flex-wrap gap-2'>
            {widths.map((w) => (
              <button
                key={w}
                type='button'
                aria-pressed={width === w}
                onClick={() => setWidth(w)}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-xs transition-colors',
                  width === w
                    ? 'border-ink bg-ink text-white'
                    : 'border-line hover:border-fg-muted'
                )}>
                {w}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className='flex flex-col gap-3'>
        {canBuy && (
          <form action={action} className='flex flex-col gap-2'>
            <input type='hidden' name='variantId' value={selected.id} />
            <Button
              type='submit'
              variant='primary'
              size='lg'
              disabled={pending}
              className='w-full'>
              {pending ? messages.product.adding : messages.product.addToCart}
            </Button>
            {state.status !== 'idle' ? (
              <p
                role='status'
                className={cn(
                  'text-xs',
                  state.status === 'error' ? 'text-bordo' : 'text-fg-muted'
                )}>
                {state.message}{' '}
                {state.status === 'success' ? (
                  <Link
                    href='/sacola'
                    className='text-fg underline underline-offset-4'>
                    {messages.product.viewCart}
                  </Link>
                ) : null}
              </p>
            ) : null}
          </form>
        )}
        <ButtonLink
          href={appointmentHref}
          variant={canBuy ? 'outline' : 'dark'}
          size='lg'
          className='w-full'>
          {messages.product.bookPrivateVisit}
        </ButtonLink>
        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp}?text=${whatsappText}`}
            target='_blank'
            rel='noreferrer'
            className='inline-flex items-center justify-center gap-2 py-2 text-sm text-fg-muted hover:text-fg'>
            <WhatsappIcon className='size-4' />
            {messages.product.whatsapp}
          </a>
        )}
      </div>

      {showPrice && isSetting && (
        <p className='text-xs text-fg-muted'>
          {messages.product.settingPriceNote}
        </p>
      )}
    </div>
  );
}
