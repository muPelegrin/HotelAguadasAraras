import type { Metadata, Viewport } from 'next';
import { Figtree, Gloock } from 'next/font/google';
import './globals.css';
import { SEO } from '@/lib/seo';
import { HOTEL } from '@/data/hotel';
import { JsonLd } from '@/components/JsonLd';

const gloock = Gloock({ weight: '400', subsets: ['latin'], display: 'swap', variable: '--font-gloock' });
const figtree = Figtree({ subsets: ['latin'], display: 'swap', variable: '--font-figtree' });

export const metadata: Metadata = {
  metadataBase: new URL(HOTEL.siteUrl),
  title: SEO.title,
  description: SEO.description,
  applicationName: HOTEL.name,
  keywords: [
    'hotel em Paraguaçu Paulista',
    'hotel de lazer em Paraguaçu Paulista',
    'Day Use em Paraguaçu Paulista',
    'hotel com piscina e ofurô',
    'hotel para eventos em Paraguaçu Paulista',
  ],
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  icons: { icon: '/brand/favicon.png', apple: '/brand/favicon.png' },
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: '/',
    siteName: HOTEL.name,
    title: SEO.title,
    description: SEO.description,
    images: [{ url: SEO.ogImage, width: 1200, height: 630, alt: 'Piscina do Hotel Água das Araras com a tenda branca e árvores altas' }],
  },
  twitter: { card: 'summary_large_image', title: SEO.title, description: SEO.description, images: [SEO.ogImage] },
};

export const viewport: Viewport = {
  themeColor: '#0f2a22',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${gloock.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        {/* Marca o documento como "JS ativo" antes da pintura, para que estados iniciais de animação não pisquem. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <JsonLd />
      </head>
      <body>{children}</body>
    </html>
  );
}
