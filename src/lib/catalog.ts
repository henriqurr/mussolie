/** Shared catalog vocabulary: stored values and their pt-BR labels. */

export const METALS = [
  { value: 'ouro-amarelo', label: 'Ouro amarelo', swatch: '#d9b45a' },
  { value: 'ouro-branco', label: 'Ouro branco', swatch: '#e3e3e0' },
  { value: 'ouro-rose', label: 'Ouro rosé', swatch: '#e6b7a5' },
  { value: 'platina', label: 'Platina', swatch: '#cfd2d4' },
] as const;

export const SHAPES = [
  { value: 'redondo', label: 'Redondo' },
  { value: 'oval', label: 'Oval' },
  { value: 'princesa', label: 'Princesa' },
  { value: 'gota', label: 'Gota' },
  { value: 'esmeralda', label: 'Esmeralda' },
  { value: 'marquise', label: 'Marquise' },
] as const;

export const STYLES = [
  { value: 'solitario', label: 'Solitário' },
  { value: 'halo', label: 'Halo' },
  { value: 'pave', label: 'Pavê' },
  { value: 'tres-pedras', label: 'Três pedras' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'classico', label: 'Clássico' },
] as const;

export const CATEGORY_GROUPS = [
  { value: 'noivas', label: 'Noivas' },
  { value: 'joias', label: 'Joias' },
] as const;

export type Metal = (typeof METALS)[number]['value'];
export type Shape = (typeof SHAPES)[number]['value'];
export type Style = (typeof STYLES)[number]['value'];
export type CategoryGroup = (typeof CATEGORY_GROUPS)[number]['value'];

export const SORT_OPTIONS = [
  { value: 'destaques', label: 'Destaques' },
  { value: 'novidades', label: 'Novidades' },
  { value: 'menor-preco', label: 'Menor preço' },
  { value: 'maior-preco', label: 'Maior preço' },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]['value'];

function labelOf(
  list: readonly { value: string; label: string }[],
  value: string | null | undefined
) {
  return list.find((item) => item.value === value)?.label ?? value ?? '';
}

export const metalLabel = (value: string | null | undefined) =>
  labelOf(METALS, value);
export const shapeLabel = (value: string | null | undefined) =>
  labelOf(SHAPES, value);
export const styleLabel = (value: string | null | undefined) =>
  labelOf(STYLES, value);
