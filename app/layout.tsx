import type { Metadata } from 'next';
import { Fraunces, Instrument_Sans, Noto_Sans_Oriya } from 'next/font/google';
import { siteConfig } from '@/src/config/site';
import { SmoothScrollProvider } from '@/src/components/layout/SmoothScrollProvider';
import { Nav } from '@/src/components/nav/Nav';
import { PageTransition } from '@/src/components/layout/PageTransition';
import { Footer } from '@/src/components/layout/Footer';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['300', '400'],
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

const PAGE_TITLE = `${siteConfig.name} — Traditional Patachitra Gallery`;
const PAGE_DESC = `${siteConfig.name} in Bhubaneswar, Odisha presents traditional Patachitra cloth paintings created with natural and mineral pigments.`;

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: PAGE_TITLE,
    template: `%s | ${siteConfig.name}`,
  },
  description: PAGE_DESC,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    type: 'website',
    locale: 'en_IN',
    siteName: siteConfig.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_TITLE,
    description: PAGE_DESC,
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
        <SmoothScrollProvider>
          <Nav />
          <main id="main-content" tabIndex={-1} className="focus:outline-none">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
