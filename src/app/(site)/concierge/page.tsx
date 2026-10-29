import { Mail, Phone } from 'lucide-react';
import type { Metadata } from 'next';

import { ContactForm } from '@/components/site/forms/contact-form';
import { WhatsappIcon } from '@/components/site/icons';
import { PageIntro } from '@/components/site/page-intro';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { messages } from '@/i18n';
import { getSettings } from '@/server/queries/content';

export const metadata: Metadata = {
  title: messages.meta.concierge,
  description: messages.meta.conciergeDescription,
};

export default async function ConciergePage() {
  const general = await getSettings('general');

  const channels = [
    general.whatsapp && {
      icon: <WhatsappIcon className='size-5' />,
      label: messages.concierge.whatsapp,
      value: messages.concierge.whatsappHours,
      href: `https://wa.me/${general.whatsapp}`,
    },
    general.phone && {
      icon: <Phone className='size-5' strokeWidth={1.25} />,
      label: messages.concierge.phone,
      value: general.phone,
      href: `tel:${general.phone.replace(/\D/g, '')}`,
    },
    general.email && {
      icon: <Mail className='size-5' strokeWidth={1.25} />,
      label: messages.concierge.email,
      value: general.email,
      href: `mailto:${general.email}`,
    },
  ].filter(Boolean) as {
    icon: React.ReactNode;
    label: string;
    value: string;
    href: string;
  }[];

  return (
    <Container className='pb-20'>
      <PageIntro title={messages.meta.concierge}>
        {messages.concierge.intro}
      </PageIntro>
      <div className='grid gap-14 lg:grid-cols-[1fr_1.4fr] lg:gap-20'>
        <aside className='flex flex-col gap-8'>
          <ul className='divide-y divide-line border-y border-line'>
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel='noreferrer'
                  className='flex items-center gap-4 py-5 hover:text-bordo'>
                  <span className='text-bordo'>{c.icon}</span>
                  <span className='flex flex-col'>
                    <span className='text-sm'>{c.label}</span>
                    <span className='text-xs text-fg-muted'>{c.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className='bg-areia p-8'>
            <p className='heading-display text-sm'>
              {messages.concierge.preferInPerson}
            </p>
            <p className='mt-2 text-sm text-fg-muted'>
              {messages.concierge.preferInPersonText}
            </p>
            <ButtonLink
              href='/agendamento'
              variant='dark'
              size='sm'
              className='mt-5'>
              {messages.concierge.book}
            </ButtonLink>
          </div>
        </aside>
        <ContactForm />
      </div>
    </Container>
  );
}
