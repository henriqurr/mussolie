import type { SettingsValue } from '@/lib/validators/settings';

export type ShippingMethod = 'padrao' | 'expresso' | 'retirada';

export type PricedLine = { unitPriceCents: number; quantity: number };

export function subtotalCents(lines: PricedLine[]) {
  return lines.reduce(
    (sum, line) => sum + line.unitPriceCents * line.quantity,
    0
  );
}

export function shippingOptions(
  subtotal: number,
  shipping: SettingsValue<'shipping'>
) {
  const free = subtotal >= shipping.freeShippingFromCents;
  const options: {
    method: ShippingMethod;
    label: string;
    detail: string;
    cents: number;
  }[] = [
    {
      method: 'padrao',
      label: 'Entrega segura',
      detail: '5 a 8 dias úteis, com seguro',
      cents: free ? 0 : shipping.standardCents,
    },
    {
      method: 'expresso',
      label: 'Entrega expressa',
      detail: '2 a 3 dias úteis, com seguro',
      cents: shipping.expressCents,
    },
  ];
  if (shipping.storePickup) {
    options.push({
      method: 'retirada',
      label: 'Retirar no ateliê',
      detail: 'Com hora marcada',
      cents: 0,
    });
  }
  return options;
}

export function shippingCents(
  method: ShippingMethod,
  subtotal: number,
  shipping: SettingsValue<'shipping'>
) {
  const option = shippingOptions(subtotal, shipping).find(
    (o) => o.method === method
  );
  if (!option) throw new Error(`Forma de entrega indisponível: ${method}`);
  return option.cents;
}

export function installmentOptions(
  totalCents: number,
  maxInstallments: number,
  minInstallmentCents = 30000
) {
  const max = Math.max(
    1,
    Math.min(maxInstallments, Math.floor(totalCents / minInstallmentCents) || 1)
  );
  return Array.from({ length: max }, (_, i) => ({
    count: i + 1,
    valueCents: Math.ceil(totalCents / (i + 1)),
  }));
}
