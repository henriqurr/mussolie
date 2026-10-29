import { Clock, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';

import { WhatsappIcon } from '@/components/site/icons';
import { PageIntro } from '@/components/site/page-intro';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { messages } from '@/i18n';
import { getStores } from '@/server/queries/content';

export const metadata: Metadata = {
  title: messages.meta.stores,
  description: messages.meta.storesDescription,
};

export default async function StoresPage() {
  const stores = await getStores();

  return (
    <Container className='pb-20'>
      <PageIntro title={messages.stores.title}>
        {messages.stores.intro}
      </PageIntro>
      {stores.length ? (
        <ul className='grid gap-10 md:grid-cols-2'>
          {stores.map((store) => (
            <li key={store.id} className='flex flex-col border border-line'>
              <div className='relative aspect-[16/9] bg-areia'>
                {store.image ? (
                  <Image
                    src={store.image}
                    alt=''
                    fill
                    sizes='(min-width: 768px) 50vw, 100vw'
                    className='object-cover'
                  />
                ) : null}
              </div>
              <div className='flex flex-1 flex-col gap-4 p-8'>
                <h2 className='heading-display text-lg'>{store.name}</h2>
                <ul className='space-y-3 text-sm text-fg-muted'>
                  <li className='flex gap-3'>
                    <MapPin
                      className='mt-0.5 size-4 shrink-0 text-bordo'
                      strokeWidth={1.25}
                    />
                    <span>
                      {store.address}, {store.city} - {store.state}
                      {store.zip ? `, ${store.zip}` : ''}
                    </span>
                  </li>
                  {store.hours ? (
                    <li className='flex gap-3'>
                      <Clock
                        className='mt-0.5 size-4 shrink-0 text-bordo'
                        strokeWidth={1.25}
                      />
                      {store.hours}
                    </li>
                  ) : null}
                  {store.phone ? (
                    <li className='flex gap-3'>
                      <Phone
                        className='mt-0.5 size-4 shrink-0 text-bordo'
                        strokeWidth={1.25}
                      />
                      {store.phone}
                    </li>
                  ) : null}
                </ul>
                <div className='mt-auto flex flex-wrap gap-3 pt-4'>
                  <ButtonLink href='/agendamento' variant='dark' size='sm'>
                    {messages.stores.book}
                  </ButtonLink>
                  {store.whatsapp ? (
                    <a
                      href={`https://wa.me/${store.whatsapp}`}
                      target='_blank'
                      rel='noreferrer'
                      className='inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-xs hover:border-ink'>
                      <WhatsappIcon className='size-4' />
                      {messages.stores.whatsapp}
                    </a>
                  ) : null}
                  {store.mapUrl ? (
                    <a
                      href={store.mapUrl}
                      target='_blank'
                      rel='noreferrer'
                      className='inline-flex h-9 items-center px-2 text-xs underline underline-offset-4'>
                      {messages.stores.map}
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className='text-center text-sm text-fg-muted'>
          {messages.stores.empty}
        </p>
      )}
    </Container>
  );
}
