'use client';

import type { Route } from 'next';
import Image from 'next/image';
import { useState } from 'react';

import { Sparkle } from '@/components/brand/sparkle';
import { ButtonLink } from '@/components/ui/button';
import { Container, SectionTitle } from '@/components/ui/container';
import { format, messages } from '@/i18n';
import { cn } from '@/lib/utils';
import type { StandardsData } from '@/lib/validators/home';

/**
 * "O padrão Mussoi": a row of panels where the active one widens to reveal
 * its copy (desktop); stacked cards on mobile.
 */
export function StandardsSection({ data }: { data: StandardsData }) {
  const [active, setActive] = useState(0);

  return (
    <section className='py-16 lg:py-20'>
      <Container>
        <SectionTitle className='mb-8'>{data.title}</SectionTitle>
      </Container>

      <ul className='hidden h-140 gap-px lg:flex'>
        {data.items.map((item, i) => {
          const isActive = i === active;
          return (
            <li
              key={item.title}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className={cn(
                'relative overflow-hidden transition-[flex-grow] duration-700 ease-luxe',
                isActive ? 'grow-5' : 'grow'
              )}
              style={{ flexBasis: 0 }}>
              <Image
                src={item.image}
                alt=''
                fill
                sizes='(min-width: 1024px) 60vw, 100vw'
                className={cn(
                  'object-cover transition-[filter] duration-700',
                  isActive ? 'grayscale-0' : 'grayscale-60'
                )}
              />
              <div
                className={cn(
                  'absolute inset-0 transition-opacity duration-700',
                  isActive
                    ? 'bg-linear-to-t from-espresso/80 via-espresso/10 to-transparent'
                    : 'bg-espresso/25'
                )}
              />
              <div
                className={cn(
                  'absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 p-8 text-white transition-all duration-500',
                  isActive
                    ? 'translate-y-0 opacity-100 delay-200'
                    : 'pointer-events-none translate-y-4 opacity-0'
                )}>
                <h3 className='heading-display text-lg'>{item.title}</h3>
                <p className='max-w-sm text-sm text-white/80'>{item.text}</p>
                <ButtonLink
                  href={item.href as Route}
                  variant='outline-light'
                  size='sm'
                  className='mt-2'
                  tabIndex={isActive ? 0 : -1}>
                  {messages.home.learnMore}
                </ButtonLink>
              </div>
              {!isActive && (
                <button
                  type='button'
                  onClick={() => setActive(i)}
                  className='absolute inset-0 flex items-end justify-center pb-8 text-white'
                  aria-label={format(messages.home.viewStandard, {
                    title: item.title,
                  })}>
                  <Sparkle className='size-3 opacity-80' />
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <ul className='scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:px-6 lg:hidden'>
        {data.items.map((item) => (
          <li
            key={item.title}
            className='relative aspect-3/4 w-[78%] shrink-0 snap-start overflow-hidden sm:w-[45%]'>
            <Image
              src={item.image}
              alt=''
              fill
              sizes='80vw'
              className='object-cover'
            />
            <div className='absolute inset-0 bg-linear-to-t from-espresso/85 via-espresso/10 to-transparent' />
            <div className='absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 p-6 text-white'>
              <h3 className='heading-display text-base'>{item.title}</h3>
              <p className='text-sm text-white/80'>{item.text}</p>
              <ButtonLink
                href={item.href as Route}
                variant='outline-light'
                size='sm'
                className='mt-2'>
                {messages.home.learnMore}
              </ButtonLink>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
