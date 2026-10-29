import type { Metadata, Viewport } from 'next';
import { Jost, Marcellus } from 'next/font/google';
import './globals.css';

const marcellus = Marcellus({
  variable: '--font-marcellus',
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  display: 'swap',
});

const jost = Jost({
  variable: '--font-jost',
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Mussoi | Joalheria autoral, anéis de noivado e alianças',
    template: '%s | Mussoi',
  },
  description:
    'Anéis de noivado, alianças e joias em ouro 18K e diamantes, desenhados e feitos à mão no ateliê Mussoi.',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Mussoi',
  },
};

export const viewport: Viewport = {
  themeColor: '#500404',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='pt-BR'
      data-scroll-behavior='smooth'
      className={`${marcellus.variable} ${jost.variable} h-full`}
      suppressHydrationWarning>
      <body className='flex min-h-full flex-col'>{children}</body>
    </html>
  );
}
