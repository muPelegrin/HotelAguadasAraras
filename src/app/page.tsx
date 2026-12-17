import { BookingProvider } from '@/components/BookingProvider';
import { Header } from '@/components/Header';
import { ScrollProgress } from '@/components/ScrollProgress';
import { ScrollManager } from '@/components/ScrollManager';
import { WhatsAppFab } from '@/components/WhatsAppFab';
import { MobileBookBar } from '@/components/MobileBookBar';
import { Hero } from '@/sections/Hero';
import { PackagesBand } from '@/sections/PackagesBand';
import { About } from '@/sections/About';
import { Leisure } from '@/sections/Leisure';
import { Suites } from '@/sections/Suites';
import { DayUse } from '@/sections/DayUse';
import { Dining } from '@/sections/Dining';
import { Events } from '@/sections/Events';
import { Gallery } from '@/sections/Gallery';
import { Reputation } from '@/sections/Reputation';
import { Tourism } from '@/sections/Tourism';
import { Location } from '@/sections/Location';
import { FinalCta } from '@/sections/FinalCta';
import { Footer } from '@/sections/Footer';
import { Mascot } from '@/mascot/Mascot';

/**
 * Narrativa "Um dia sob as árvores": chegada (hero), o hotel, a água, onde dormir, o dia avulso,
 * a mesa, os eventos, o dia em fotos, o que dizem, a cidade, como chegar e o convite final.
 */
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
        <Reputation />
        <Tourism />
        <Location />
        <FinalCta />
      </main>
      <Footer />
      <Mascot />
      <MobileBookBar />
      <WhatsAppFab />
    </BookingProvider>
  );
}
