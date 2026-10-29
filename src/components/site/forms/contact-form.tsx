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
import { sendContactMessage } from '@/server/actions/leads';

const SUBJECTS = [
  messages.forms.subjects.engagement,
  messages.forms.subjects.bands,
  messages.forms.subjects.jewelry,
  messages.forms.subjects.onlineOrder,
  messages.forms.subjects.care,
  messages.forms.subjects.other,
];

export function ContactForm() {
  const [state, action, pending] = useActionState(
    sendContactMessage,
    initialFormState
  );
  const errors = state.fieldErrors ?? {};
  const v = state.values ?? {};

  if (state.status === 'success') {
    return (
      <div className='flex flex-col items-center gap-4 border border-line px-8 py-14 text-center'>
        <p className='heading-display text-lg'>
          {messages.forms.messageReceived}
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
      <Field label={messages.forms.nameLabel} name='name' error={errors.name}>
        <TextInput
          name='name'
          defaultValue={v.name}
          autoComplete='name'
          required
          error={errors.name}
        />
      </Field>
      <Field
        label={messages.forms.emailLabel}
        name='email'
        error={errors.email}>
        <TextInput
          name='email'
          defaultValue={v.email}
          type='email'
          autoComplete='email'
          required
          error={errors.email}
        />
      </Field>
      <Field label={messages.forms.phoneOptional} name='phone'>
        <TextInput
          name='phone'
          defaultValue={v.phone}
          type='tel'
          autoComplete='tel'
        />
      </Field>
      <Field
        label={messages.forms.subjectLabel}
        name='subject'
        error={errors.subject}>
        <SelectInput
          name='subject'
          defaultValue={v.subject ?? SUBJECTS[0]}
          error={errors.subject}>
          {SUBJECTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </SelectInput>
      </Field>
      <Field
        label={messages.forms.messageLabel}
        name='message'
        error={errors.message}
        className='sm:col-span-2'>
        <TextArea
          name='message'
          defaultValue={v.message}
          rows={5}
          required
          error={errors.message}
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
          {pending ? messages.forms.sending : messages.forms.sendMessage}
        </Button>
      </div>
    </form>
  );
}
