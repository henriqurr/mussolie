import { CookieBanner } from '@/components/site/cookie-banner';
import { SiteHeader } from '@/components/site/header/site-header';
import { SiteFooter } from '@/components/site/site-footer';

export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <SiteHeader />
      <main id='conteudo' className='flex-1'>
        {children}
      </main>
      <SiteFooter />
      <CookieBanner />
    </>
  );
}
