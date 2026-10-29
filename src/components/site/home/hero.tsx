'use client';

import type { Route } from 'next';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import { Sparkle } from '@/components/brand/sparkle';
import { ButtonLink } from '@/components/ui/button';
import { format, messages } from '@/i18n';
import { cn } from '@/lib/utils';
import type { HeroData } from '@/lib/validators/home';

/**
 * Split hero: crossfading image on the left two-thirds, copy on the right
 * (the Verragio layout). The star glint on first paint is the page's one
 * orchestrated motion moment.
 */
export function Hero({ data }: { data: HeroData }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = data.slides;
  const slide = slides[index];

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduce) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      data.intervalSeconds * 1000
    );
    return () => clearInterval(id);
  }, [slides.length, paused, data.intervalSeconds]);

  return (
    <section
      aria-roledescription={messages.home.carousel}
      aria-label={messages.home.highlights}
      className='grid lg:min-h-[min(82vh,760px)] lg:grid-cols-[2fr_1fr]'
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}>
      <div className='relative aspect-4/3 overflow-hidden bg-areia lg:aspect-auto'>
        {slides.map((s, i) => (
          <Image
            key={s.image + i}
            src={s.image}
            alt={s.imageAlt}
            fill
            sizes='(min-width: 1024px) 66vw, 100vw'
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : undefined}
            quality={90}
            className={cn(
              'object-cover transition-[opacity,transform] duration-1800 ease-luxe',
              i === index ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
            )}
          />
        ))}
      </div>

      <div className='flex flex-col items-center justify-center gap-6 px-6 py-12 text-center lg:px-12'>
        <Sparkle className='size-5 animate-glint text-bordo' />
        <div
          key={index}
          className='flex animate-rise flex-col items-center gap-5'>
          <h1 className='heading-display max-w-sm text-2xl leading-snug sm:text-[1.75rem]'>
            {slide.title}
          </h1>
          {slide.text && (
            <p className='max-w-xs text-sm text-fg-muted'>{slide.text}</p>
          )}
          <ButtonLink
            href={slide.ctaHref as Route}
            variant='outline'
            className='mt-2'>
            {slide.ctaLabel}
          </ButtonLink>
        </div>
        {slides.length > 1 && (
          <div
            className='mt-6 flex gap-3'
            role='tablist'
            aria-label={messages.home.chooseHighlight}>
            {slides.map((s, i) => (
              <button
                key={s.title + i}
                type='button'
                role='tab'
                aria-selected={i === index}
                aria-label={format(messages.home.highlight, {
                  index: i + 1,
                  title: s.title,
                })}
                onClick={() => setIndex(i)}
                className='group flex h-6 items-center'>
                <span
                  className={cn(
                    'block h-px transition-all duration-500',
                    i === index
                      ? 'w-10 bg-bordo'
                      : 'w-5 bg-line group-hover:bg-fg-muted'
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
