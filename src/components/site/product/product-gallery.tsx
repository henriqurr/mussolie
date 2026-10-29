'use client';

import Image from 'next/image';
import { useEffect, useState, ViewTransition, type ReactNode } from 'react';

import { Sparkle } from '@/components/brand/sparkle';

const DESKTOP_MEDIA = '(min-width: 1024px)';

function MorphWrap({
  slug,
  enabled,
  children,
}: {
  slug: string;
  enabled: boolean;
  children: ReactNode;
}) {
  if (!enabled) return children;
  return (
    <ViewTransition name={`product-${slug}`} share='morph' default='none'>
      {children}
    </ViewTransition>
  );
}

/** 2×2 grid on desktop (Verragio layout); swipeable strip on mobile. */
export function ProductGallery({
  slug,
  images,
  name,
}: {
  slug: string;
  images: { url: string; alt: string | null }[];
  name: string;
}) {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MEDIA);
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (!images.length) {
    return (
      <div className='flex aspect-square items-center justify-center bg-areia text-bordo/40'>
        <Sparkle className='size-10' />
      </div>
    );
  }

  return (
    <>
      <ul className='-mx-4 scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden'>
        {images.map((image, index) => (
          <li
            key={image.url}
            className='relative aspect-square w-[88%] shrink-0 snap-center bg-areia'>
            {index === 0 ? (
              <MorphWrap slug={slug} enabled={!isDesktop}>
                <Image
                  src={image.url}
                  alt={image.alt ?? name}
                  fill
                  sizes='90vw'
                  loading='eager'
                  className='object-cover'
                />
              </MorphWrap>
            ) : (
              <Image
                src={image.url}
                alt={image.alt ?? name}
                fill
                sizes='90vw'
                loading='lazy'
                className='object-cover'
              />
            )}
          </li>
        ))}
      </ul>
      <ul className='hidden grid-cols-2 gap-2 lg:grid'>
        {images.slice(0, 6).map((image, index) => (
          <li
            key={image.url}
            className={`relative aspect-square overflow-hidden bg-areia ${images.length === 1 ? 'col-span-2' : ''}`}>
            {index === 0 ? (
              <MorphWrap slug={slug} enabled={isDesktop}>
                <Image
                  src={image.url}
                  alt={image.alt ?? name}
                  fill
                  sizes='(min-width: 1024px) 30vw, 50vw'
                  loading='eager'
                  fetchPriority='high'
                  quality={90}
                  className='object-cover transition-transform duration-1200 ease-luxe hover:scale-105'
                />
              </MorphWrap>
            ) : (
              <Image
                src={image.url}
                alt={image.alt ?? name}
                fill
                sizes='(min-width: 1024px) 30vw, 50vw'
                loading={index < 2 ? 'eager' : 'lazy'}
                quality={90}
                className='object-cover transition-transform duration-1200 ease-luxe hover:scale-105'
              />
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
