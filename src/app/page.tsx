import { BookingProvider } from '@/components/BookingProvider';
import { Header } from '@/components/Header';
import { ScrollProgress } from '@/components/ScrollProgress';
import { WhatsAppFab } from '@/components/WhatsAppFab';
import { MobileBookBar } from '@/components/MobileBookBar';
import { NAV } from '@/data/nav';
import { Hero } from '@/sections/Hero';
import { PackagesBand } from '@/sections/PackagesBand';
import { About } from '@/sections/About';
import { Leisure } from '@/sections/Leisure';
import { Suites } from '@/sections/Suites';

export default function Home() {
  return (
    <BookingProvider>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <ScrollProgress />
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <PackagesBand />
        <About />
        <Leisure />
        <Suites />
        {NAV.filter((n) => !['#hotel', '#lazer', '#suites'].includes(n.href)).map((n) => (
          <section key={n.href} id={n.href.slice(1)} className="min-h-screen" />
        ))}
      </main>
      <MobileBookBar />
      <WhatsAppFab />
    </BookingProvider>
  );
}
