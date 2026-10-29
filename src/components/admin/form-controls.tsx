'use client';

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import { useFormStatus } from 'react-dom';

import { cn } from '@/lib/utils';
import type { FormState } from '@/lib/validators/forms';

import { adminButton } from './ui';

export function SubmitButton({
  children,
  pendingLabel = 'Salvando…',
  variant = 'primary',
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: 'primary' | 'danger' | 'secondary';
}) {
  const { pending } = useFormStatus();
  return (
    <button type='submit' disabled={pending} className={adminButton(variant)}>
      {pending ? pendingLabel : children}
    </button>
  );
}

/** Inline result of a form action; success messages fade after a few seconds. */
export function FormFeedback({ state }: { state: FormState }) {
  const [visible, setVisible] = useState(true);
  const [last, setLast] = useState(state);
  if (state !== last) {
    setLast(state);
    setVisible(true);
  }
  useEffect(() => {
    if (state.status !== 'success') return;
    const id = setTimeout(() => setVisible(false), 4000);
    return () => clearTimeout(id);
  }, [state]);

  if (!visible || state.status === 'idle' || !state.message) return null;
  return (
    <p
      role={state.status === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-md px-3 py-2 text-sm',
        state.status === 'error'
          ? 'bg-bordo-50 text-bordo'
          : 'bg-emerald-50 text-emerald-800'
      )}>
      {state.message}
    </p>
  );
}

/** Button that runs a server action after a confirm() prompt (deletes and other irreversible changes). */
export function ConfirmActionButton({
  action,
  fields,
  confirmMessage,
  children,
  variant = 'ghost',
  className,
}: {
  action: (formData: FormData) => Promise<unknown>;
  fields: Record<string, string | number>;
  confirmMessage: string;
  children: ReactNode;
  variant?: 'ghost' | 'danger' | 'secondary';
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type='button'
      disabled={pending}
      className={cn(
        adminButton(variant),
        variant === 'ghost' && 'text-bordo hover:text-bordo',
        className
      )}
      onClick={() => {
        if (!window.confirm(confirmMessage)) return;
        const fd = new FormData();
        for (const [k, v] of Object.entries(fields)) fd.set(k, String(v));
        startTransition(async () => {
          await action(fd);
        });
      }}>
      {pending ? 'Aguarde…' : children}
    </button>
  );
}

/** Select that submits its action as soon as the value changes (status columns). */
export function AutoSubmitSelect({
  action,
  name,
  defaultValue,
  hidden,
  options,
}: {
  action: (formData: FormData) => Promise<unknown>;
  name: string;
  defaultValue: string;
  hidden: Record<string, string | number>;
  options: { value: string; label: string }[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form ref={formRef}>
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type='hidden' name={k} value={v} />
      ))}
      <select
        name={name}
        defaultValue={defaultValue}
        disabled={pending}
        aria-label='Alterar status'
        onChange={() => {
          const form = formRef.current;
          if (!form) return;
          const fd = new FormData(form);
          startTransition(async () => {
            await action(fd);
          });
        }}
        className='h-8 rounded-md border border-line bg-white px-2 text-xs'>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </form>
  );
}

/**
 * After a failed save React resets the form to its default values; these helpers
 * prefer what the user just submitted so their edits survive validation errors.
 */
export function submittedValues(state: FormState) {
  const v = state.status === 'error' ? state.values : undefined;
  return {
    val: <T,>(name: string, fallback: T) =>
      v && name in v ? v[name] : fallback,
    checked: (name: string, fallback: boolean) =>
      v ? v[name] === 'on' : fallback,
  };
}
