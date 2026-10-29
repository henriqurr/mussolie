import { messages } from '@/i18n';

const METAL_SWATCH: Record<Metal, string> = {
  'yellow-gold': '#d9b45a',
  'white-gold': '#e3e3e0',
  'rose-gold': '#e6b7a5',
  'platinum': '#cfd2d4',
};

const METAL_LABEL: Record<Metal, string> = {
  'yellow-gold': messages.catalog.metalLabel.yellowGold,
  'white-gold': messages.catalog.metalLabel.whiteGold,
  'rose-gold': messages.catalog.metalLabel.roseGold,
  'platinum': messages.catalog.metalLabel.platinum,
};

const SHAPE_LABEL: Record<Shape, string> = {
  round: messages.catalog.shapeLabel.round,
  oval: messages.catalog.shapeLabel.oval,
  princess: messages.catalog.shapeLabel.princess,
  pear: messages.catalog.shapeLabel.pear,
  emerald: messages.catalog.shapeLabel.emerald,
  marquise: messages.catalog.shapeLabel.marquise,
};

const STYLE_LABEL: Record<Style, string> = {
  'solitaire': messages.catalog.styleLabel.solitaire,
  'halo': messages.catalog.styleLabel.halo,
  'pave': messages.catalog.styleLabel.pave,
  'three-stone': messages.catalog.styleLabel.threeStone,
  'vintage': messages.catalog.styleLabel.vintage,
  'classic': messages.catalog.styleLabel.classic,
};

const SORT_LABEL: Record<SortOption, string> = {
  'featured': messages.catalog.sortLabel.featured,
  'newest': messages.catalog.sortLabel.newest,
  'price-asc': messages.catalog.sortLabel.priceAsc,
  'price-desc': messages.catalog.sortLabel.priceDesc,
};

function labelOf<T extends string>(
  labels: Record<T, string>,
  value: string | null | undefined
) {
  if (!value) return '';
  return labels[value as T] ?? value;
}

export const metalLabel = (value: string | null | undefined) =>
  labelOf(METAL_LABEL, value);
export const shapeLabel = (value: string | null | undefined) =>
  labelOf(SHAPE_LABEL, value);
export const styleLabel = (value: string | null | undefined) =>
  labelOf(STYLE_LABEL, value);

export function metalOptions() {
  return metals.map((value) => ({
    value,
    label: METAL_LABEL[value],
    swatch: METAL_SWATCH[value],
  }));
}

export function shapeOptions() {
  return shapes.map((value) => ({ value, label: SHAPE_LABEL[value] }));
}

export function styleOptions() {
  return styles.map((value) => ({ value, label: STYLE_LABEL[value] }));
}

export function sortOptions() {
  return sortValues.map((value) => ({ value, label: SORT_LABEL[value] }));
}

export function parseSort(value: string | undefined) {
  return parseCode(value, sortValues, {
    'destaques': SortOption.Featured,
    'novidades': SortOption.Newest,
    'menor-preco': SortOption.PriceAsc,
    'maior-preco': SortOption.PriceDesc,
  });
}

export function parseMetal(value: string | undefined) {
  return parseCode(value, metals, {
    'ouro-amarelo': Metal.YellowGold,
    'ouro-branco': Metal.WhiteGold,
    'ouro-rose': Metal.RoseGold,
    'platina': Metal.Platinum,
  });
}

export function parseShape(value: string | undefined) {
  return parseCode(value, shapes, {
    redondo: Shape.Round,
    princesa: Shape.Princess,
    gota: Shape.Pear,
    esmeralda: Shape.Emerald,
  });
}

export function parseStyle(value: string | undefined) {
  return parseCode(value, styles, {
    'solitario': Style.Solitaire,
    'tres-pedras': Style.ThreeStone,
    'classico': Style.Classic,
  });
}

function parseCode<T extends string>(
  value: string | undefined,
  current: readonly T[],
  legacy: Record<string, T>
) {
  if (!value) return undefined;
  if ((current as readonly string[]).includes(value)) return value as T;
  return legacy[value];
}

export enum Metal {
  YellowGold = 'yellow-gold',
  WhiteGold = 'white-gold',
  RoseGold = 'rose-gold',
  Platinum = 'platinum',
}

export enum Shape {
  Round = 'round',
  Oval = 'oval',
  Princess = 'princess',
  Pear = 'pear',
  Emerald = 'emerald',
  Marquise = 'marquise',
}

export enum Style {
  Solitaire = 'solitaire',
  Halo = 'halo',
  Pave = 'pave',
  ThreeStone = 'three-stone',
  Vintage = 'vintage',
  Classic = 'classic',
}

export enum CategoryGroup {
  Bridal = 'bridal',
  Jewelry = 'jewelry',
}

export enum PriceMode {
  Display = 'display',
  OnRequest = 'on-request',
}

export enum PublishStatus {
  Draft = 'draft',
  Published = 'published',
}

export enum SortOption {
  Featured = 'featured',
  Newest = 'newest',
  PriceAsc = 'price-asc',
  PriceDesc = 'price-desc',
}

const metals = [
  Metal.YellowGold,
  Metal.WhiteGold,
  Metal.RoseGold,
  Metal.Platinum,
] as const;

const shapes = [
  Shape.Round,
  Shape.Oval,
  Shape.Princess,
  Shape.Pear,
  Shape.Emerald,
  Shape.Marquise,
] as const;

const styles = [
  Style.Solitaire,
  Style.Halo,
  Style.Pave,
  Style.ThreeStone,
  Style.Vintage,
  Style.Classic,
] as const;

const sortValues = [
  SortOption.Featured,
  SortOption.Newest,
  SortOption.PriceAsc,
  SortOption.PriceDesc,
] as const;
