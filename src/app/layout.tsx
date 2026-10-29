import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import { Jost, Marcellus } from 'next/font/google';

import { messages } from '@/i18n';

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
    default: messages.meta.title,
    template: messages.meta.titleTemplate,
  },
  description: messages.meta.description,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: messages.meta.siteName,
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
      <body className='flex min-h-full flex-col'>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
