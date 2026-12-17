import type { Metadata, Viewport } from 'next';
import { Figtree, Gloock } from 'next/font/google';
import './globals.css';

const gloock = Gloock({ weight: '400', subsets: ['latin'], display: 'swap', variable: '--font-gloock' });
const figtree = Figtree({ subsets: ['latin'], display: 'swap', variable: '--font-figtree' });

export const metadata: Metadata = {
  title: 'Hotel Água das Araras',
};

export const viewport: Viewport = {
  themeColor: '#0f2a22',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${gloock.variable} ${figtree.variable}`}>
      <head>
        {/* Marca o documento como "JS ativo" antes da pintura, para que estados iniciais de animação não pisquem. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
