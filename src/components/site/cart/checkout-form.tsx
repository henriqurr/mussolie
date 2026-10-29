'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Field,
  FormMessage,
  SelectInput,
  TextInput,
} from '@/components/ui/form-field';
import { installmentOptions, type ShippingMethod } from '@/lib/cart-math';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import { initialFormState } from '@/lib/validators/forms';
import { placeOrder } from '@/server/actions/checkout';

type ShippingOption = {
  method: ShippingMethod;
  label: string;
  detail: string;
  cents: number;
};

export function CheckoutForm({
  subtotalCents,
  shippingOptions,
  pixEnabled,
  cardEnabled,
  maxInstallments,
  isMock,
}: {
  subtotalCents: number;
  shippingOptions: ShippingOption[];
  pixEnabled: boolean;
  cardEnabled: boolean;
  maxInstallments: number;
  isMock: boolean;
}) {
  const [state, action, pending] = useActionState(placeOrder, initialFormState);
  const [shipping, setShipping] = useState<ShippingMethod>(
    shippingOptions[0]?.method ?? 'padrao'
  );
  const [payment, setPayment] = useState<'pix' | 'cartao'>(
    pixEnabled ? 'pix' : 'cartao'
  );
  const errors = state.fieldErrors ?? {};
  const v = state.values ?? {};

  const shippingCents =
    shippingOptions.find((o) => o.method === shipping)?.cents ?? 0;
  const total = subtotalCents + shippingCents;

  return (
    <form
      action={action}
      noValidate
      className='grid gap-12 lg:grid-cols-[1fr_380px]'>
      <div className='flex flex-col gap-12'>
        <Section title='Seus dados'>
          <Field
            label='Nome completo'
            name='name'
            error={errors.name}
            className='sm:col-span-2'>
            <TextInput
              name='name'
              defaultValue={v.name}
              autoComplete='name'
              required
              error={errors.name}
            />
          </Field>
          <Field label='E-mail' name='email' error={errors.email}>
            <TextInput
              name='email'
              defaultValue={v.email}
              type='email'
              autoComplete='email'
              required
              error={errors.email}
            />
          </Field>
          <Field label='Telefone' name='phone' error={errors.phone}>
            <TextInput
              name='phone'
              defaultValue={v.phone}
              type='tel'
              autoComplete='tel'
              required
              error={errors.phone}
            />
          </Field>
          <Field label='CPF ou CNPJ' name='document' error={errors.document}>
            <TextInput
              name='document'
              defaultValue={v.document}
              inputMode='numeric'
              required
              error={errors.document}
            />
          </Field>
        </Section>

        <Section title='Endereço de entrega'>
          <Field label='CEP' name='zip' error={errors.zip}>
            <TextInput
              name='zip'
              defaultValue={v.zip}
              inputMode='numeric'
              autoComplete='postal-code'
              required
              error={errors.zip}
            />
          </Field>
          <Field
            label='Rua'
            name='street'
            error={errors.street}
            className='sm:col-span-2'>
            <TextInput
              name='street'
              defaultValue={v.street}
              autoComplete='address-line1'
              required
              error={errors.street}
            />
          </Field>
          <Field label='Número' name='number' error={errors.number}>
            <TextInput
              name='number'
              defaultValue={v.number}
              required
              error={errors.number}
            />
          </Field>
          <Field label='Complemento' name='complement'>
            <TextInput
              name='complement'
              defaultValue={v.complement}
              autoComplete='address-line2'
            />
          </Field>
          <Field label='Bairro' name='district' error={errors.district}>
            <TextInput
              name='district'
              defaultValue={v.district}
              required
              error={errors.district}
            />
          </Field>
          <Field label='Cidade' name='city' error={errors.city}>
            <TextInput
              name='city'
              defaultValue={v.city}
              autoComplete='address-level2'
              required
              error={errors.city}
            />
          </Field>
          <Field label='Estado (UF)' name='state' error={errors.state}>
            <TextInput
              name='state'
              defaultValue={v.state}
              maxLength={2}
              autoComplete='address-level1'
              required
              error={errors.state}
            />
          </Field>
        </Section>

        <fieldset>
          <legend className='heading-display mb-6 text-base'>Entrega</legend>
          <div className='grid gap-3'>
            {shippingOptions.map((option) => (
              <label
                key={option.method}
                className={cn(
                  'flex cursor-pointer items-center gap-4 border px-5 py-4 transition-colors',
                  shipping === option.method
                    ? 'border-ink'
                    : 'border-line hover:border-fg-muted'
                )}>
                <input
                  type='radio'
                  name='shippingMethod'
                  value={option.method}
                  checked={shipping === option.method}
                  onChange={() => setShipping(option.method)}
                  className='accent-bordo'
                />
                <span className='flex-1'>
                  <span className='block text-sm'>{option.label}</span>
                  <span className='block text-xs text-fg-muted'>
                    {option.detail}
                  </span>
                </span>
                <span className='text-sm'>
                  {option.cents ? formatPrice(option.cents) : 'Grátis'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className='heading-display mb-6 text-base'>Pagamento</legend>
          <div className='mb-6 flex gap-2'>
            {pixEnabled ? (
              <PaymentTab
                active={payment === 'pix'}
                onClick={() => setPayment('pix')}>
                Pix
              </PaymentTab>
            ) : null}
            {cardEnabled ? (
              <PaymentTab
                active={payment === 'cartao'}
                onClick={() => setPayment('cartao')}>
                Cartão de crédito
              </PaymentTab>
            ) : null}
          </div>
          <input type='hidden' name='paymentMethod' value={payment} />
          {payment === 'pix' ? (
            <p className='bg-areia px-5 py-4 text-sm text-fg-muted'>
              O código Pix aparece na próxima tela e vale por 30 minutos.
            </p>
          ) : (
            <div className='grid gap-6 sm:grid-cols-2'>
              <Field
                label='Número do cartão'
                name='cardNumber'
                error={errors.cardNumber}
                className='sm:col-span-2'>
                <TextInput
                  name='cardNumber'
                  defaultValue={v.cardNumber}
                  inputMode='numeric'
                  autoComplete='cc-number'
                  error={errors.cardNumber}
                />
              </Field>
              <Field
                label='Nome impresso'
                name='cardName'
                error={errors.cardName}
                className='sm:col-span-2'>
                <TextInput
                  name='cardName'
                  defaultValue={v.cardName}
                  autoComplete='cc-name'
                  error={errors.cardName}
                />
              </Field>
              <Field
                label='Validade (MM/AA)'
                name='cardExpiry'
                error={errors.cardExpiry}>
                <TextInput
                  name='cardExpiry'
                  defaultValue={v.cardExpiry}
                  placeholder='MM/AA'
                  autoComplete='cc-exp'
                  error={errors.cardExpiry}
                />
              </Field>
              <Field label='CVV' name='cardCvv' error={errors.cardCvv}>
                <TextInput
                  name='cardCvv'
                  defaultValue={v.cardCvv}
                  inputMode='numeric'
                  autoComplete='cc-csc'
                  error={errors.cardCvv}
                />
              </Field>
              <Field
                label='Parcelas'
                name='installments'
                className='sm:col-span-2'>
                <SelectInput
                  name='installments'
                  defaultValue={v.installments ?? '1'}>
                  {installmentOptions(total, maxInstallments).map((o) => (
                    <option key={o.count} value={o.count}>
                      {o.count}x de {formatPrice(o.valueCents)} sem juros
                    </option>
                  ))}
                </SelectInput>
              </Field>
              {isMock ? (
                <p className='text-xs text-fg-muted sm:col-span-2'>
                  Ambiente de teste: qualquer cartão é aprovado, exceto 4000
                  0000 0000 0002 (recusado).
                </p>
              ) : null}
            </div>
          )}
        </fieldset>
      </div>

      <aside className='h-fit bg-areia p-8 lg:sticky lg:top-40'>
        <h2 className='heading-display mb-6 text-base'>Resumo</h2>
        <dl className='space-y-3 text-sm'>
          <div className='flex justify-between'>
            <dt className='text-fg-muted'>Subtotal</dt>
            <dd>{formatPrice(subtotalCents)}</dd>
          </div>
          <div className='flex justify-between'>
            <dt className='text-fg-muted'>Entrega</dt>
            <dd>{shippingCents ? formatPrice(shippingCents) : 'Grátis'}</dd>
          </div>
          <div className='flex justify-between border-t border-line pt-3 text-base'>
            <dt>Total</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
        <div className='mt-6 flex flex-col gap-3'>
          <FormMessage status={state.status} message={state.message} />
          <Button
            type='submit'
            variant='primary'
            size='lg'
            disabled={pending}
            className='w-full'>
            {pending
              ? 'Processando…'
              : payment === 'pix'
                ? 'Gerar Pix'
                : 'Pagar com cartão'}
          </Button>
        </div>
      </aside>
    </form>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className='heading-display mb-6 text-base'>{title}</legend>
      <div className='grid gap-6 sm:grid-cols-2'>{children}</div>
    </fieldset>
  );
}

function PaymentTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type='button'
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full border px-5 py-2 text-sm transition-colors',
        active
          ? 'border-ink bg-ink text-white'
          : 'border-line hover:border-fg-muted'
      )}>
      {children}
    </button>
  );
}
