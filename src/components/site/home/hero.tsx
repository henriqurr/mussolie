import type { Route } from 'next';

import { HeroSlide } from '@/components/site/home/hero-slide';
import { HeroVideo } from '@/components/site/home/hero-video';
import { ButtonLink } from '@/components/ui/button';
import { messages } from '@/i18n';
import type { HeroData } from '@/lib/validators/home';

/**
 * Split hero: crossfading image on the left two-thirds, copy on the right
 * (the Verragio layout). The star glint on first paint is the page's one
 * orchestrated motion moment.
 */
export function Hero({ data }: { data: HeroData }) {
  const first = data.slides[0];
  if (first.videoDesktop || first.videoMobile)
    return <VideoHero slide={first} />;
  return <HeroSlide data={data} />;
}

/**
 * Full-bleed cinematic hero: the looping ring film is the only motion, copy
 * sits as HTML in the lower left over a local scrim for contrast.
 */
function VideoHero({ slide }: { slide: HeroData['slides'][number] }) {
  return (
    <section
      aria-label={messages.home.highlights}
      className='relative isolate flex h-[min(88svh,820px)] min-h-130 items-end overflow-hidden bg-[#1a100c] text-areia'>
      <HeroVideo
        poster={slide.image}
        alt={slide.imageAlt}
        desktop={slide.videoDesktop}
        mobile={slide.videoMobile}
      />
      <div
        aria-hidden
        className='pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-[#1a100c]/90 via-[#1a100c]/45 to-transparent sm:inset-y-0 sm:right-auto sm:h-auto sm:w-2/3 sm:bg-linear-to-r'
      />
      <div className='relative z-10 flex max-w-xl flex-col items-start gap-5 px-6 pb-20 sm:px-12 sm:pb-16 lg:px-16'>
        <h1 className='heading-display text-3xl leading-tight sm:text-4xl lg:text-[2.75rem]'>
          {slide.title}
        </h1>
        {slide.text && (
          <p className='max-w-sm text-base leading-relaxed text-areia/80'>
            {slide.text}
          </p>
        )}
        <ButtonLink
          href={slide.ctaHref as Route}
          variant='outline-light'
          className='mt-2'>
          {slide.ctaLabel}
        </ButtonLink>
      </div>
    </section>
  );
}
