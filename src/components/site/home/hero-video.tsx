'use client';

import { Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { messages } from '@/i18n';
import { cn } from '@/lib/utils';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/**
 * Muted ambient loop over a priority poster. The poster stays the LCP element;
 * the video fades in only once frames are playing, and is never mounted for
 * reduced-motion or Save-Data visitors.
 */
export function HeroVideo({
  poster,
  alt,
  desktop,
  mobile,
}: {
  poster: string;
  alt: string;
  desktop: string;
  mobile: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const canPlay = useSyncExternalStore(
    subscribeMotion,
    allowsVideo,
    () => false
  );
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || paused) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [canPlay, paused]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (paused) video.play().catch(() => {});
    else video.pause();
    setPaused(!paused);
  };

  return (
    <>
      <Image
        src={poster}
        alt={alt}
        fill
        priority
        sizes='100vw'
        quality={85}
        className='object-cover'
      />
      {canPlay && (
        <video
          ref={ref}
          aria-hidden
          muted
          loop
          playsInline
          autoPlay
          preload='metadata'
          poster={poster}
          onPlaying={() => setPlaying(true)}
          className={cn(
            'absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-luxe',
            playing ? 'opacity-100' : 'opacity-0'
          )}>
          {mobile && (
            <source src={mobile} type='video/mp4' media='(max-width: 767px)' />
          )}
          <source src={desktop || mobile} type='video/mp4' />
        </video>
      )}
      {canPlay && (
        <button
          type='button'
          onClick={toggle}
          aria-label={
            paused ? messages.home.playVideo : messages.home.pauseVideo
          }
          className='absolute right-5 bottom-5 z-10 grid size-10 place-items-center rounded-full border border-areia/40 text-areia transition-colors hover:bg-areia/10 sm:right-8 sm:bottom-8'>
          {paused ? (
            <Play className='size-4' aria-hidden />
          ) : (
            <Pause className='size-4' aria-hidden />
          )}
        </button>
      )}
    </>
  );
}

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function allowsVideo() {
  const saveData = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection?.saveData;
  return !saveData && !window.matchMedia(REDUCED_MOTION).matches;
}
