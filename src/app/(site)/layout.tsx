import NextTopLoader from 'nextjs-toploader';

import { CookieBanner } from '@/components/site/cookie-banner';
import { SiteHeader } from '@/components/site/header/site-header';
import { SiteFooter } from '@/components/site/site-footer';

export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <NextTopLoader
        color='#f2ede8'
        height={4}
        showSpinner={false}
        shadow={false}
        zIndex={60}
        easing='cubic-bezier(0.22, 1, 0.36, 1)'
        showAtBottom={false}
      />
      <SiteHeader />
      <main id='conteudo' className='flex-1'>
        {children}
      </main>
      <SiteFooter />
      <CookieBanner />
    </>
  );
}
