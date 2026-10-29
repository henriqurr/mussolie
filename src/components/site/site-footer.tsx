import { cacheLife, cacheTag } from 'next/cache';
import Link from 'next/link';

import { Logo } from '@/components/brand/logo';
import { Sparkle } from '@/components/brand/sparkle';
import { Container } from '@/components/ui/container';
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
  const careLinks = [
    { href: '/concierge', label: 'Fale com um consultor' },
    { href: '/agendamento', label: 'Agendar visita' },
    { href: '/lojas', label: 'Lojas' },
    ...pages
      .filter((p) => !legalSlugs.has(p.slug) && p.slug !== 'sobre')
      .map((p) => ({ href: `/p/${p.slug}`, label: p.title })),
  ];
  const houseLinks = [
    { href: '/p/sobre', label: 'Sobre a Mussoi' },
    { href: '/p/nosso-atelie', label: 'Nosso ateliê' },
    { href: '/p/filosofia', label: 'Filosofia de design' },
    { href: '/p/origem-responsavel', label: 'Origem responsável' },
    { href: '/colecoes', label: 'Coleções' },
  ];
  const legalLinks = pages
    .filter((p) => legalSlugs.has(p.slug))
    .map((p) => ({ href: `/p/${p.slug}`, label: p.title }));

  const socials = [
    { href: social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: social.pinterest, label: 'Pinterest', Icon: PinterestIcon },
    { href: social.youtube, label: 'YouTube', Icon: YoutubeIcon },
    { href: social.tiktok, label: 'TikTok', Icon: TiktokIcon },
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
        <FooterColumn title='Atendimento' links={careLinks} />
        <FooterColumn title='A Mussoi' links={houseLinks} />
        <FooterColumn title='Legal' links={legalLinks} />
        <div className='flex flex-col gap-8'>
          {socials.length ? (
            <div>
              <h2 className='nav-caps mb-4 text-white'>Acompanhe</h2>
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
            <h2 className='nav-caps mb-2 text-white'>Receba novidades</h2>
            <p className='mb-2 text-sm text-white/60'>
              Lançamentos e convites para eventos no ateliê.
            </p>
            <NewsletterForm />
          </div>
        </div>
      </Container>
      <div className='border-t border-white/10'>
        <Container className='flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/50 sm:flex-row'>
          <p>
            © {new Date().getFullYear()} Mussoi. Todos os direitos reservados.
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
  links: { href: string; label: string }[];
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
