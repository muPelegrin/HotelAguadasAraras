import { BookingProvider } from '@/components/BookingProvider';
import { Header } from '@/components/Header';
import { ScrollProgress } from '@/components/ScrollProgress';
import { WhatsAppFab } from '@/components/WhatsAppFab';
import { MobileBookBar } from '@/components/MobileBookBar';
import { ScrollManager } from '@/components/ScrollManager';
import { NAV } from '@/data/nav';
import { Hero } from '@/sections/Hero';
import { PackagesBand } from '@/sections/PackagesBand';
import { About } from '@/sections/About';
import { Leisure } from '@/sections/Leisure';
import { Suites } from '@/sections/Suites';
import { DayUse } from '@/sections/DayUse';
import { Dining } from '@/sections/Dining';
import { Events } from '@/sections/Events';
import { Gallery } from '@/sections/Gallery';

export default function Home() {
  return (
    <BookingProvider>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <ScrollProgress />
      <ScrollManager />
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <PackagesBand />
        <About />
        <Leisure />
        <Suites />
        <DayUse />
        <Dining />
        <Events />
        <Gallery />
        {NAV.filter((n) => !['#hotel', '#lazer', '#suites', '#day-use', '#gastronomia', '#eventos', '#galeria'].includes(n.href)).map((n) => (
          <section key={n.href} id={n.href.slice(1)} className="min-h-screen" />
        ))}
      </main>
      <MobileBookBar />
      <WhatsAppFab />
    </BookingProvider>
  );
}
