import Image from 'next/image';

import { Container } from '@/components/ui/container';

export function ListingBanner({
  title,
  description,
  image,
}: {
  title: string;
  description?: string | null;
  image?: string | null;
}) {
  if (!image) {
    return (
      <Container className='flex flex-col items-center gap-3 pt-14 pb-6 text-center'>
        <h1 className='heading-display text-2xl sm:text-3xl'>{title}</h1>
        {description ? (
          <p className='max-w-xl text-sm text-fg-muted'>{description}</p>
        ) : null}
      </Container>
    );
  }
  return (
    <section className='relative isolate flex min-h-[260px] items-end overflow-hidden sm:min-h-[340px]'>
      <Image
        src={image}
        alt=''
        fill
        loading='eager'
        sizes='100vw'
        className='-z-10 object-cover'
      />
      <div className='absolute inset-0 -z-10 bg-gradient-to-t from-espresso/75 via-espresso/25 to-transparent' />
      <Container className='flex flex-col items-center gap-3 pb-10 text-center text-white'>
        <h1 className='heading-display text-2xl sm:text-3xl'>{title}</h1>
        {description ? (
          <p className='max-w-xl text-sm text-white/80'>{description}</p>
        ) : null}
      </Container>
    </section>
  );
}
