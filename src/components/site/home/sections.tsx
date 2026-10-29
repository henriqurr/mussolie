import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { ButtonLink } from '@/components/ui/button';
import { Carousel } from '@/components/ui/carousel';
import { Container, SectionTitle } from '@/components/ui/container';
import { SortOption } from '@/lib/catalog';
import type {
  CategoryGridData,
  ConciergeData,
  FeatureBannerData,
  ProductCarouselData,
} from '@/lib/validators/home';
import { getCategoriesByGroup, listProducts } from '@/server/queries/catalog';

import { ProductCard } from '../product-card';

export async function ProductCarouselSection({
  data,
}: {
  data: ProductCarouselData;
}) {
  const products = await listProducts({
    onlyNew: data.source === SortOption.Newest,
    onlyFeatured: data.source === SortOption.Featured,
    sort:
      data.source === SortOption.Newest
        ? SortOption.Newest
        : SortOption.Featured,
    limit: data.limit,
  });
  if (!products.length) return null;

  return (
    <section className='py-16 lg:py-20'>
      <Container>
        <Carousel title={<SectionTitle>{data.title}</SectionTitle>}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </Carousel>
      </Container>
    </section>
  );
}

export async function CategoryGridSection({
  data,
}: {
  data: CategoryGridData;
}) {
  const categories = await getCategoriesByGroup(data.group);
  if (!categories.length) return null;

  return (
    <section className='py-16 lg:py-20'>
      <SectionTitle className='mb-10 text-center'>{data.title}</SectionTitle>
      <ul className='grid grid-cols-2 gap-px bg-line lg:grid-cols-4'>
        {categories.slice(0, 4).map((category) => (
          <li key={category.id} className='bg-white'>
            <Link href={`/${category.slug}`} className='group block'>
              <div className='relative aspect-[4/3.4] overflow-hidden bg-areia'>
                {category.image && (
                  <Image
                    src={category.image}
                    alt=''
                    fill
                    sizes='(min-width: 1024px) 25vw, 50vw'
                    className='object-cover transition-transform duration-1200 ease-luxe group-hover:scale-105'
                  />
                )}
              </div>
              <p className='nav-caps px-3 py-5 text-center transition-colors group-hover:text-bordo'>
                {category.name}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Image with a dark panel on the right ("Discover timeless perfection"). */
export function FeatureBannerSection({ data }: { data: FeatureBannerData }) {
  return (
    <section className='grid bg-ink text-white lg:grid-cols-[2fr_1fr]'>
      <div className='relative aspect-16/10 lg:aspect-auto lg:min-h-140'>
        <Image
          src={data.image}
          alt={data.imageAlt}
          fill
          sizes='(min-width: 1024px) 66vw, 100vw'
          className='object-cover'
        />
      </div>
      <div className='flex flex-col items-center justify-center gap-6 px-8 py-16 text-center'>
        <h2 className='heading-display max-w-xs text-2xl leading-snug'>
          {data.title}
        </h2>
        {data.text && (
          <p className='max-w-xs text-sm text-white/70'>{data.text}</p>
        )}
        <ButtonLink
          href={data.ctaHref as Route}
          variant='light'
          className='mt-2'>
          {data.ctaLabel}
        </ButtonLink>
      </div>
    </section>
  );
}

export function ConciergeSection({ data }: { data: ConciergeData }) {
  return (
    <section className='relative isolate overflow-hidden'>
      <Image
        src={data.image}
        alt=''
        fill
        sizes='100vw'
        className='-z-10 object-cover'
      />
      <div className='absolute inset-0 -z-10 bg-linear-to-r from-espresso/85 via-espresso/50 to-transparent' />
      <Container className='flex min-h-110 flex-col justify-center gap-8 py-20 text-white'>
        <h2 className='heading-display max-w-md text-2xl leading-snug sm:text-3xl'>
          {data.title}
        </h2>
        <div className='flex flex-wrap gap-3'>
          <ButtonLink href={data.primaryHref as Route} variant='light'>
            {data.primaryLabel}
          </ButtonLink>
          <ButtonLink
            href={data.secondaryHref as Route}
            variant='outline-light'>
            {data.secondaryLabel}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
