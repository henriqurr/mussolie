const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});
const dateFmt = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' });
const dateTimeFmt = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

/** Prices are stored as integer cents. */
export function formatPrice(cents: number) {
  return brl.format(cents / 100);
}

export function formatDate(value: Date | string) {
  return dateFmt.format(new Date(value));
}

export function formatDateTime(value: Date | string) {
  return dateTimeFmt.format(new Date(value));
}

export function parsePriceToCents(value: string) {
  const normalized = value
    .replace(/[^\d,.-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const number = Number.parseFloat(normalized);
  return Number.isFinite(number) ? Math.round(number * 100) : 0;
}
