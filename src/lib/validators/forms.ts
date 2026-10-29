import { z } from 'zod';

const phone = z
  .string()
  .trim()
  .min(8, 'Informe um telefone com DDD')
  .max(20, 'Telefone muito longo');

export const appointmentSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome'),
  email: z.email('Informe um e-mail válido').trim(),
  phone,
  preferredDate: z.iso.date('Escolha uma data'),
  preferredTime: z.string().trim().default(''),
  storeId: z.coerce.number().int().positive().optional(),
  productSlug: z.string().trim().optional(),
  message: z.string().trim().max(2000).default(''),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome'),
  email: z.email('Informe um e-mail válido').trim(),
  phone: z.string().trim().default(''),
  subject: z.string().trim().min(2, 'Escolha um assunto'),
  message: z
    .string()
    .trim()
    .min(10, 'Conte um pouco mais (mínimo de 10 caracteres)')
    .max(4000),
});

export const newsletterSchema = z.object({
  email: z.email('Informe um e-mail válido').trim().toLowerCase(),
});

export const checkoutSchema = z
  .object({
    name: z.string().trim().min(3, 'Informe seu nome completo'),
    email: z.email('Informe um e-mail válido').trim(),
    phone,
    document: z
      .string()
      .trim()
      .transform((v) => v.replace(/\D/g, ''))
      .refine(
        (v) => v.length === 11 || v.length === 14,
        'Informe um CPF ou CNPJ válido'
      ),
    zip: z
      .string()
      .trim()
      .transform((v) => v.replace(/\D/g, ''))
      .refine((v) => v.length === 8, 'Informe um CEP válido'),
    street: z.string().trim().min(2, 'Informe a rua'),
    number: z.string().trim().min(1, 'Informe o número'),
    complement: z.string().trim().default(''),
    district: z.string().trim().min(2, 'Informe o bairro'),
    city: z.string().trim().min(2, 'Informe a cidade'),
    state: z.string().trim().length(2, 'Use a sigla do estado, ex.: SP'),
    shippingMethod: z.enum(['padrao', 'expresso', 'retirada']),
    paymentMethod: z.enum(['pix', 'cartao']),
    cardNumber: z.string().trim().default(''),
    cardName: z.string().trim().default(''),
    cardExpiry: z.string().trim().default(''),
    cardCvv: z.string().trim().default(''),
    installments: z.coerce.number().int().min(1).max(12).default(1),
  })
  .superRefine((value, ctx) => {
    if (value.paymentMethod !== 'cartao') return;
    if (value.cardNumber.replace(/\D/g, '').length < 13)
      ctx.addIssue({
        code: 'custom',
        path: ['cardNumber'],
        message: 'Informe o número do cartão',
      });
    if (value.cardName.length < 3)
      ctx.addIssue({
        code: 'custom',
        path: ['cardName'],
        message: 'Informe o nome impresso',
      });
    if (!/^\d{2}\/\d{2}$/.test(value.cardExpiry))
      ctx.addIssue({
        code: 'custom',
        path: ['cardExpiry'],
        message: 'Use o formato MM/AA',
      });
    if (!/^\d{3,4}$/.test(value.cardCvv))
      ctx.addIssue({
        code: 'custom',
        path: ['cardCvv'],
        message: 'CVV inválido',
      });
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** Shape returned by every form Server Action, consumed by `useActionState`. */
export type FormState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Submitted values, echoed back so fields keep their content after React resets the form. */
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: 'idle' };

export function formDataToObject(formData: FormData) {
  const result: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith('$ACTION')) continue;
    const existing = result[key];
    if (existing === undefined) result[key] = value;
    else
      result[key] = Array.isArray(existing)
        ? [...existing, value]
        : [existing, value];
  }
  return result;
}

/** String values of a submitted form, minus fields that must never be echoed back (passwords, card data). */
export function formValues(formData: FormData, exclude: string[] = []) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (
      key.startsWith('$ACTION') ||
      exclude.includes(key) ||
      typeof value !== 'string'
    )
      continue;
    values[key] = value;
  }
  return values;
}

export function validationError(
  error: z.ZodError,
  message = 'Revise os campos destacados.',
  values?: Record<string, string>
): FormState {
  return {
    status: 'error',
    message,
    fieldErrors: z.flattenError(error).fieldErrors,
    values,
  };
}
