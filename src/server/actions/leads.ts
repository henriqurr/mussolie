'use server';

import { after } from 'next/server';

import { format, messages } from '@/i18n';
import {
  appointmentSchema,
  contactSchema,
  formDataToObject,
  formValues,
  newsletterSchema,
  validationError,
  type FormState,
} from '@/lib/validators/forms';
import { db } from '@/server/db/client';
import {
  appointments,
  contactMessages,
  newsletterSubscribers,
} from '@/server/db/schema';
import { getSettings } from '@/server/queries/content';
import { isRateLimited } from '@/server/rate-limit';
import { email } from '@/server/services/email';

const SPAM_RESPONSE: FormState = {
  status: 'success',
  message: messages.forms.spam,
};

function isBot(formData: FormData) {
  return Boolean(formData.get('website'));
}

export async function requestAppointment(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (isBot(formData)) return SPAM_RESPONSE;
  if (await isRateLimited('appointment')) {
    return {
      status: 'error',
      message: messages.forms.rateLimited,
      values: formValues(formData),
    };
  }

  const parsed = appointmentSchema.safeParse(formDataToObject(formData));
  if (!parsed.success)
    return validationError(parsed.error, undefined, formValues(formData));
  const data = parsed.data;

  await db.insert(appointments).values({
    name: data.name,
    email: data.email,
    phone: data.phone,
    preferredDate: data.preferredDate,
    preferredTime: data.preferredTime || null,
    storeId: data.storeId ?? null,
    productSlug: data.productSlug || null,
    message: data.message || null,
  });

  after(async () => {
    const general = await getSettings('general');
    await email.send({
      to: data.email,
      subject: messages.forms.appointmentEmailSubject,
      text: format(messages.forms.appointmentEmailBody, {
        name: data.name,
        date: data.preferredDate,
      }),
    });
    if (general.email) {
      await email.send({
        to: general.email,
        subject: `Novo agendamento: ${data.name}`,
        text: `${data.name} (${data.phone}) pediu visita em ${data.preferredDate} ${data.preferredTime}.`,
      });
    }
  });

  return {
    status: 'success',
    message: messages.forms.appointmentSuccess,
  };
}

export async function sendContactMessage(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (isBot(formData)) return SPAM_RESPONSE;
  if (await isRateLimited('contact')) {
    return {
      status: 'error',
      message: messages.forms.contactRateLimited,
      values: formValues(formData),
    };
  }

  const parsed = contactSchema.safeParse(formDataToObject(formData));
  if (!parsed.success)
    return validationError(parsed.error, undefined, formValues(formData));

  await db
    .insert(contactMessages)
    .values({ ...parsed.data, phone: parsed.data.phone || null });

  after(() =>
    email.send({
      to: parsed.data.email,
      subject: messages.forms.contactEmailSubject,
      text: format(messages.forms.contactEmailBody, { name: parsed.data.name }),
    })
  );

  return {
    status: 'success',
    message: messages.forms.contactSuccess,
  };
}

export async function subscribeNewsletter(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (isBot(formData)) return SPAM_RESPONSE;
  if (await isRateLimited('newsletter', 10)) {
    return { status: 'error', message: messages.forms.newsletterRetry };
  }

  const parsed = newsletterSchema.safeParse(formDataToObject(formData));
  if (!parsed.success)
    return validationError(parsed.error, messages.forms.newsletterInvalid);

  await db
    .insert(newsletterSubscribers)
    .values({ email: parsed.data.email })
    .onConflictDoNothing();
  return { status: 'success', message: messages.forms.newsletterSuccess };
}
