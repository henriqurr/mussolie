'use server';

import { eq } from 'drizzle-orm';
import { refresh } from 'next/cache';
import { z } from 'zod';

import { requireRole } from '@/server/auth-guard';
import { db } from '@/server/db/client';
import {
  appointments,
  contactMessages,
  newsletterSubscribers,
  orders,
} from '@/server/db/schema';

const appointmentStatus = z.enum([
  'novo',
  'confirmado',
  'concluido',
  'cancelado',
]);
const orderStatus = z.enum([
  'pendente',
  'pago',
  'recusado',
  'enviado',
  'entregue',
  'cancelado',
]);

export async function updateAppointmentStatus(formData: FormData) {
  await requireRole('editor');
  const status = appointmentStatus.parse(formData.get('status'));
  await db
    .update(appointments)
    .set({ status })
    .where(eq(appointments.id, Number(formData.get('id'))));
  refresh();
}

export async function deleteAppointment(formData: FormData) {
  await requireRole('editor');
  await db
    .delete(appointments)
    .where(eq(appointments.id, Number(formData.get('id'))));
  refresh();
}

export async function setMessageRead(formData: FormData) {
  await requireRole('editor');
  await db
    .update(contactMessages)
    .set({ read: formData.get('read') === 'true' })
    .where(eq(contactMessages.id, Number(formData.get('id'))));
  refresh();
}

export async function deleteMessage(formData: FormData) {
  await requireRole('editor');
  await db
    .delete(contactMessages)
    .where(eq(contactMessages.id, Number(formData.get('id'))));
  refresh();
}

export async function updateOrderStatus(formData: FormData) {
  await requireRole('editor');
  const status = orderStatus.parse(formData.get('status'));
  const id = z.uuid().parse(formData.get('id'));
  await db.update(orders).set({ status }).where(eq(orders.id, id));
  refresh();
}

export async function deleteSubscriber(formData: FormData) {
  await requireRole('editor');
  await db
    .delete(newsletterSubscribers)
    .where(eq(newsletterSubscribers.id, Number(formData.get('id'))));
  refresh();
}
