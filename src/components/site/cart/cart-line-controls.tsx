'use client';

import { useTransition } from 'react';

import { messages } from '@/i18n';
import { removeCartItem, updateCartItem } from '@/server/actions/cart';

export function CartLineControls({
  itemId,
  quantity,
  max,
}: {
  itemId: number;
  quantity: number;
  max: number;
}) {
  const [pending, startTransition] = useTransition();
  const options = Array.from(
    { length: Math.max(1, Math.min(5, max)) },
    (_, i) => i + 1
  );

  const submit = (action: (fd: FormData) => Promise<void>, qty?: number) => {
    const fd = new FormData();
    fd.set('itemId', String(itemId));
    if (qty !== undefined) fd.set('quantity', String(qty));
    startTransition(() => action(fd));
  };

  return (
    <div className='flex items-center gap-5' aria-busy={pending}>
      <label className='flex items-center gap-2 text-xs text-fg-muted'>
        {messages.cart.quantity}
        <select
          value={quantity}
          disabled={pending}
          onChange={(e) => submit(updateCartItem, Number(e.target.value))}
          className='h-9 border border-line bg-white px-2 text-sm text-fg'>
          {options.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <button
        type='button'
        disabled={pending}
        onClick={() => submit(removeCartItem)}
        className='text-xs text-fg-muted underline underline-offset-4 hover:text-bordo'>
        {messages.cart.remove}
      </button>
    </div>
  );
}
