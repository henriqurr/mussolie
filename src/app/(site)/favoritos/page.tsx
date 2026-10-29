import type { Metadata } from 'next';

import { FavoritesList } from '@/components/site/favorites-list';
import { PageIntro } from '@/components/site/page-intro';
import { Container } from '@/components/ui/container';
import { messages } from '@/i18n';

export const metadata: Metadata = {
  title: messages.meta.favorites,
  robots: { index: false },
};

export default function FavoritesPage() {
  return (
    <Container className='pb-20'>
      <PageIntro title={messages.meta.favorites} />
      <FavoritesList />
    </Container>
  );
}
