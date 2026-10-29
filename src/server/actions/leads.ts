'use server';

import { after } from 'next/server';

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
  message: 'Recebemos sua mensagem.',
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
      message:
        'Muitas solicitações seguidas. Tente novamente em alguns minutos.',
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
      subject: 'Recebemos seu pedido de visita',
      text: `Olá, ${data.name}. Vamos confirmar sua visita para ${data.preferredDate} pelo telefone ou e-mail informado.`,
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
    message:
      'Pedido enviado. Um especialista vai confirmar data e horário em até um dia útil.',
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
      message: 'Muitas mensagens seguidas. Tente novamente em alguns minutos.',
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
      subject: 'Recebemos sua mensagem',
      text: `Olá, ${parsed.data.name}. Um consultor Mussoi vai responder em breve.`,
    })
  );

  return {
    status: 'success',
    message: 'Mensagem enviada. Respondemos em até um dia útil.',
  };
}

export async function subscribeNewsletter(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (isBot(formData)) return SPAM_RESPONSE;
  if (await isRateLimited('newsletter', 10)) {
    return { status: 'error', message: 'Tente novamente em alguns minutos.' };
  }

  const parsed = newsletterSchema.safeParse(formDataToObject(formData));
  if (!parsed.success)
    return validationError(parsed.error, 'Informe um e-mail válido.');

  await db
    .insert(newsletterSubscribers)
    .values({ email: parsed.data.email })
    .onConflictDoNothing();
  return { status: 'success', message: 'Inscrição confirmada.' };
}
