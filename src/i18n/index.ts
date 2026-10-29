import { pt } from '@/i18n/pt';

export const messages = pt;

export function format(
  template: string,
  values: Record<string, string | number>
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? '')
  );
}

export type Messages = typeof pt;
