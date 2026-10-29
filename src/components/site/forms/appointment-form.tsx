'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Field,
  FormMessage,
  Honeypot,
  SelectInput,
  TextArea,
  TextInput,
} from '@/components/ui/form-field';
import { messages } from '@/i18n';
import { initialFormState } from '@/lib/validators/forms';
import { requestAppointment } from '@/server/actions/leads';

export function AppointmentForm({
  stores,
  productSlug,
  productName,
  defaultMessage,
  minDate,
}: {
  stores: { id: number; name: string; city: string }[];
  productSlug?: string;
  productName?: string;
  defaultMessage?: string;
  minDate: string;
}) {
  const [state, action, pending] = useActionState(
    requestAppointment,
    initialFormState
  );
  const errors = state.fieldErrors ?? {};
  const v = state.values ?? {};

  if (state.status === 'success') {
    return (
      <div className='flex flex-col items-center gap-4 border border-line px-8 py-14 text-center'>
        <p className='heading-display text-lg'>
          {messages.forms.appointmentReceived}
        </p>
        <p className='max-w-sm text-sm text-fg-muted'>{state.message}</p>
      </div>
    );
  }

  return (
    <form
      action={action}
      className='relative grid gap-6 sm:grid-cols-2'
      noValidate>
      <Honeypot />
      {productSlug ? (
        <input type='hidden' name='productSlug' value={productSlug} />
      ) : null}
      {productName ? (
        <p className='bg-areia px-4 py-3 text-sm sm:col-span-2'>
          {messages.forms.pieceOfInterest}{' '}
          <strong className='font-medium'>{productName}</strong>
        </p>
      ) : null}
      <Field
        label={messages.forms.fullNameLabel}
        name='name'
        error={errors.name}>
        <TextInput
          name='name'
          defaultValue={v.name}
          autoComplete='name'
          required
          error={errors.name}
        />
      </Field>
      <Field
        label={messages.forms.phoneWhatsapp}
        name='phone'
        error={errors.phone}>
        <TextInput
          name='phone'
          defaultValue={v.phone}
          type='tel'
          autoComplete='tel'
          required
          error={errors.phone}
        />
      </Field>
      <Field
        label={messages.forms.emailLabel}
        name='email'
        error={errors.email}
        className='sm:col-span-2'>
        <TextInput
          name='email'
          defaultValue={v.email}
          type='email'
          autoComplete='email'
          required
          error={errors.email}
        />
      </Field>
      <Field
        label={messages.forms.preferredDate}
        name='preferredDate'
        error={errors.preferredDate}>
        <TextInput
          name='preferredDate'
          defaultValue={v.preferredDate}
          type='date'
          min={minDate}
          required
          error={errors.preferredDate}
        />
      </Field>
      <Field label={messages.forms.preferredTime} name='preferredTime'>
        <SelectInput name='preferredTime' defaultValue={v.preferredTime ?? ''}>
          <option value=''>{messages.forms.noPreference}</option>
          {[
            messages.forms.morning,
            messages.forms.earlyAfternoon,
            messages.forms.lateAfternoon,
          ].map((time) => (
            <option key={time}>{time}</option>
          ))}
        </SelectInput>
      </Field>
      {stores.length ? (
        <Field
          label={messages.forms.place}
          name='storeId'
          className='sm:col-span-2'>
          <SelectInput name='storeId' defaultValue={v.storeId ?? stores[0].id}>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}, {store.city}
              </option>
            ))}
          </SelectInput>
        </Field>
      ) : null}
      <Field
        label={messages.forms.messageOptional}
        name='message'
        className='sm:col-span-2'>
        <TextArea
          name='message'
          rows={4}
          defaultValue={v.message ?? defaultMessage}
        />
      </Field>
      <div className='flex flex-col gap-3 sm:col-span-2'>
        <FormMessage status={state.status} message={state.message} />
        <Button
          type='submit'
          variant='primary'
          size='lg'
          disabled={pending}
          className='w-full sm:w-fit'>
          {pending ? messages.forms.sending : messages.forms.requestAppointment}
        </Button>
        <p className='text-xs text-fg-muted'>
          {messages.forms.appointmentConsent}
        </p>
      </div>
    </form>
  );
}
