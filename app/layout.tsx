import type { Metadata } from 'next';
import { Fraunces, Instrument_Sans, Noto_Sans_Oriya } from 'next/font/google';
import { siteConfig } from '@/src/config/site';
import { routeSeo } from '@/src/config/seo';
import { SmoothScrollProvider } from '@/src/components/layout/SmoothScrollProvider';
import { SessionIntro } from '@/src/components/layout/SessionIntro';
import { ShortlistProvider } from '@/src/components/shortlist/ShortlistProvider';
import { ShortlistSheet } from '@/src/components/shortlist/ShortlistSheet';
import { Nav } from '@/src/components/nav/Nav';
import { PageTransition } from '@/src/components/layout/PageTransition';
import { Footer } from '@/src/components/layout/Footer';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  axes: ['opsz'],
  display: 'swap',
  preload: true,
  variable: '--font-fraunces',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  preload: true,
  variable: '--font-instrument-sans',
});

const notoSansOriya = Noto_Sans_Oriya({
  subsets: ['oriya'],
  weight: ['400'],
  display: 'swap',
  preload: false,
  variable: '--font-noto-sans-oriya',
});

function resolveMetadataBase(): URL {
  const candidate =
    siteConfig.siteUrl ??
    process.env.APP_URL ??
    'http://localhost:3000';
  try {
    return new URL(candidate);
  } catch {
    return new URL('http://localhost:3000');
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: routeSeo.siteDefault.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: routeSeo.siteDefault.description,
  alternates: {
    canonical: routeSeo.siteDefault.canonical,
  },
  openGraph: {
    title: routeSeo.siteDefault.title,
    description: routeSeo.siteDefault.description,
    type: 'website',
    locale: 'en_IN',
    siteName: siteConfig.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: routeSeo.siteDefault.title,
    description: routeSeo.siteDefault.description,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${instrumentSans.variable} ${notoSansOriya.variable}`}
    >
      <body suppressHydrationWarning className="bg-paper text-ink antialiased">
        <div aria-hidden="true" className="paper-grain-overlay" />
        <SessionIntro />
        <SmoothScrollProvider>
          <ShortlistProvider>
            <Nav />
            <main
              id="main-content"
              tabIndex={-1}
              className="focus:outline-none"
            >
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
            <ShortlistSheet />
          </ShortlistProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
