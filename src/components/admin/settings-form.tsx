'use client';

import { useActionState } from 'react';

import { initialFormState } from '@/lib/validators/forms';
import { saveSettings } from '@/server/actions/admin/content';

import {
  AdminForm,
  FormFeedback,
  SubmitButton,
  submittedValues,
} from './form-controls';
import { AdminCheckbox, AdminField, AdminInput, AdminSelect, Card } from './ui';

export type SettingsField =
  | {
      name: string;
      label: string;
      kind?: 'text' | 'number' | 'password';
      hint?: string;
      wide?: boolean;
    }
  | { name: string; label: string; kind: 'boolean'; hint?: string }
  | {
      name: string;
      label: string;
      kind: 'select';
      options: { value: string; label: string }[];
      hint?: string;
    }
  | { name: string; label: string; kind: 'money'; hint?: string };

/** One settings group (general, social, payment…), saved as a single JSON row. */
export function SettingsForm({
  settingsKey,
  title,
  description,
  fields,
  values,
}: {
  settingsKey: string;
  title: string;
  description?: string;
  fields: SettingsField[];
  values: Record<string, unknown>;
}) {
  const [state, action] = useActionState(saveSettings, initialFormState);
  const errors = state.fieldErrors ?? {};
  const { val, checked } = submittedValues(state);
  const booleans = fields
    .filter((f) => f.kind === 'boolean')
    .map((f) => f.name);

  return (
    <Card title={title} description={description}>
      <AdminForm action={action} className='grid gap-4 sm:grid-cols-2'>
        <input type='hidden' name='key' value={settingsKey} />
        <input type='hidden' name='_booleans' value={booleans.join(',')} />
        {fields.map((field) => {
          const current = values[field.name];
          if (field.kind === 'boolean') {
            return (
              <div key={field.name} className='sm:col-span-2'>
                <AdminCheckbox
                  name={field.name}
                  label={field.label}
                  hint={field.hint}
                  defaultChecked={checked(field.name, Boolean(current))}
                />
              </div>
            );
          }
          if (field.kind === 'select') {
            return (
              <AdminField
                key={field.name}
                label={field.label}
                name={field.name}
                hint={field.hint}
                error={errors[field.name]}>
                <AdminSelect
                  name={field.name}
                  defaultValue={val(field.name, String(current ?? ''))}>
                  {field.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </AdminSelect>
              </AdminField>
            );
          }
          if (field.kind === 'money') {
            // Stored in cents; edited in reais.
            return (
              <AdminField
                key={field.name}
                label={field.label}
                name={`${field.name}_reais`}
                hint={field.hint}
                error={errors[field.name]}>
                <MoneyInput name={field.name} cents={Number(current ?? 0)} />
              </AdminField>
            );
          }
          return (
            <AdminField
              key={field.name}
              label={field.label}
              name={field.name}
              hint={field.hint}
              error={errors[field.name]}
              className={
                'wide' in field && field.wide ? 'sm:col-span-2' : undefined
              }>
              <AdminInput
                name={field.name}
                type={
                  field.kind === 'number'
                    ? 'number'
                    : field.kind === 'password'
                      ? 'password'
                      : 'text'
                }
                defaultValue={
                  field.kind === 'password'
                    ? ''
                    : val(field.name, String(current ?? ''))
                }
                placeholder={
                  field.kind === 'password' && current
                    ? '•••••••• (mantida)'
                    : undefined
                }
                autoComplete='off'
              />
            </AdminField>
          );
        })}
        <div className='flex flex-col gap-3 sm:col-span-2'>
          <FormFeedback state={state} />
          <div>
            <SubmitButton>Salvar</SubmitButton>
          </div>
        </div>
      </AdminForm>
    </Card>
  );
}

function MoneyInput({ name, cents }: { name: string; cents: number }) {
  return (
    <div className='flex items-center gap-2'>
      <span className='text-sm text-fg-muted'>R$</span>
      <AdminInput
        id={`${name}_reais`}
        type='number'
        min={0}
        step='0.01'
        defaultValue={(cents / 100).toFixed(2)}
        onChange={(e) => {
          const hidden = e.currentTarget.form?.elements.namedItem(
            name
          ) as HTMLInputElement | null;
          if (hidden)
            hidden.value = String(
              Math.round(Number(e.currentTarget.value || 0) * 100)
            );
        }}
      />
      <input type='hidden' name={name} defaultValue={cents} />
    </div>
  );
}
