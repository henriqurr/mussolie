import type { Metadata } from 'next';

import { FavoritesList } from '@/components/site/favorites-list';
import { PageIntro } from '@/components/site/page-intro';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = {
  title: 'Favoritos',
  robots: { index: false },
};

export default function FavoritesPage() {
  return (
    <Container className='pb-20'>
      <PageIntro title='Favoritos' />
      <FavoritesList />
    </Container>
  );
}
