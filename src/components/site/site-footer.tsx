import type { Route } from 'next';
import { cacheLife, cacheTag } from 'next/cache';
import Link from 'next/link';

import { Logo } from '@/components/brand/logo';
import { Sparkle } from '@/components/brand/sparkle';
import { Container } from '@/components/ui/container';
import { format, messages } from '@/i18n';
import { route } from '@/lib/route';
import { getFooterPages, getSettings } from '@/server/queries/content';
import { TAGS } from '@/server/queries/tags';

import {
  FacebookIcon,
  InstagramIcon,
  PinterestIcon,
  TiktokIcon,
  YoutubeIcon,
} from './icons';
import { NewsletterForm } from './newsletter-form';

export async function SiteFooter() {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.pages, TAGS.settings);

  const [pages, social, general] = await Promise.all([
    getFooterPages(),
    getSettings('social'),
    getSettings('general'),
  ]);

  const legalSlugs = new Set([
    'politica-de-privacidade',
    'termos-de-uso',
    'trocas-e-devolucoes',
  ]);
  const careLinks: { href: Route; label: string }[] = [
    { href: '/concierge', label: messages.footer.talk },
    { href: '/agendamento', label: messages.footer.book },
    { href: '/lojas', label: messages.footer.stores },
    ...pages
      .filter((p) => !legalSlugs.has(p.slug) && p.slug !== 'sobre')
      .map((p) => ({ href: `/p/${p.slug}` as Route, label: p.title })),
  ];
  const houseLinks: { href: Route; label: string }[] = [
    { href: route('/p/sobre'), label: messages.footer.about },
    { href: route('/p/nosso-atelie'), label: messages.footer.atelier },
    { href: route('/p/filosofia'), label: messages.footer.philosophy },
    { href: route('/p/origem-responsavel'), label: messages.footer.origin },
    { href: '/colecoes', label: messages.footer.collections },
  ];
  const legalLinks: { href: Route; label: string }[] = pages
    .filter((p) => legalSlugs.has(p.slug))
    .map((p) => ({ href: `/p/${p.slug}` as Route, label: p.title }));

  const socials = [
    {
      href: social.instagram,
      label: messages.footer.instagram,
      Icon: InstagramIcon,
    },
    {
      href: social.facebook,
      label: messages.footer.facebook,
      Icon: FacebookIcon,
    },
    {
      href: social.pinterest,
      label: messages.footer.pinterest,
      Icon: PinterestIcon,
    },
    { href: social.youtube, label: messages.footer.youtube, Icon: YoutubeIcon },
    { href: social.tiktok, label: messages.footer.tiktok, Icon: TiktokIcon },
  ].filter((s) => s.href);

  return (
    <footer className='mt-auto bg-espresso text-white/85'>
      <Container className='grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1.6fr] lg:gap-10'>
        <div className='flex flex-col gap-5'>
          <Logo variant='white' className='w-32 md:w-36' />
          {general.tagline ? (
            <p className='text-sm text-white/60'>{general.tagline}</p>
          ) : null}
        </div>
        <FooterColumn title={messages.footer.care} links={careLinks} />
        <FooterColumn title={messages.footer.house} links={houseLinks} />
        <FooterColumn title={messages.footer.legal} links={legalLinks} />
        <div className='flex flex-col gap-8'>
          {socials.length ? (
            <div>
              <h2 className='nav-caps mb-4 text-white'>
                {messages.footer.follow}
              </h2>
              <ul className='flex items-center gap-4'>
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target='_blank'
                      rel='noreferrer'
                      aria-label={label}
                      className='block text-white/80 hover:text-white'>
                      <Icon className='size-5' />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div>
            <h2 className='nav-caps mb-2 text-white'>
              {messages.footer.newsletterTitle}
            </h2>
            <p className='mb-2 text-sm text-white/60'>
              {messages.footer.newsletterText}
            </p>
            <NewsletterForm />
          </div>
        </div>
      </Container>
      <div className='border-t border-white/10'>
        <Container className='flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/50 sm:flex-row'>
          <p>
            {format(messages.footer.rights, {
              year: new Date().getFullYear(),
            })}
          </p>
          <Sparkle className='size-2.5 text-white/40' />
          <p>{general.address}</p>
        </Container>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: Route; label: string }[];
}) {
  return (
    <div>
      <h2 className='nav-caps mb-5 text-white'>{title}</h2>
      <ul className='space-y-3 text-sm'>
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className='text-white/70 transition-colors hover:text-white'>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
