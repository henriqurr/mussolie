import { Shape } from '@/lib/catalog';
import { cn } from '@/lib/utils';

const paths: Record<string, React.ReactNode> = {
  [Shape.Round]: (
    <>
      <circle cx='20' cy='20' r='14' />
      <circle cx='20' cy='20' r='7' />
      <path d='M20 6v7M20 27v7M6 20h7M27 20h7M10 10l5 5M25 25l5 5M30 10l-5 5M15 25l-5 5' />
    </>
  ),
  oval: (
    <>
      <ellipse cx='20' cy='20' rx='10' ry='15' />
      <ellipse cx='20' cy='20' rx='5' ry='8' />
      <path d='M20 5v7M20 28v7M10 20h5M25 20h5' />
    </>
  ),
  [Shape.Princess]: (
    <>
      <rect x='7' y='7' width='26' height='26' />
      <rect x='13' y='13' width='14' height='14' />
      <path d='M7 7l6 6M33 7l-6 6M7 33l6-6M33 33l-6-6' />
    </>
  ),
  [Shape.Pear]: (
    <>
      <path d='M20 4C26 14 31 20 31 25a11 11 0 0 1-22 0c0-5 5-11 11-21Z' />
      <path d='M20 14c3 5 5 8 5 11a5 5 0 0 1-10 0c0-3 2-6 5-11Z' />
    </>
  ),
  [Shape.Emerald]: (
    <>
      <path d='M13 5h14l6 6v18l-6 6H13l-6-6V11Z' />
      <path d='M15 10h10l3 3v14l-3 3H15l-3-3V13Z' />
    </>
  ),
  marquise: (
    <>
      <path d='M20 3C28 11 30 16 30 20s-2 9-10 17C12 29 10 24 10 20s2-9 10-17Z' />
      <path d='M20 11c4 4 5 7 5 9s-1 5-5 9c-4-4-5-7-5-9s1-5 5-9Z' />
    </>
  ),
};

/** Line drawing of a diamond cut, used in filters and the mega menu. */
export function ShapeIcon({
  shape,
  className,
}: {
  shape: string;
  className?: string;
}) {
  return (
    <svg
      viewBox='0 0 40 40'
      aria-hidden
      className={cn('size-8 fill-none stroke-current', className)}
      strokeWidth={1}
      strokeLinejoin='round'>
      {paths[shape] ?? paths[Shape.Round]}
    </svg>
  );
}
