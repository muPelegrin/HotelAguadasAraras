import { BookingProvider } from '@/components/BookingProvider';
import { Header } from '@/components/Header';
import { ScrollProgress } from '@/components/ScrollProgress';
import { WhatsAppFab } from '@/components/WhatsAppFab';
import { MobileBookBar } from '@/components/MobileBookBar';
import { NAV } from '@/data/nav';

export default function Home() {
  return (
    <BookingProvider>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <ScrollProgress />
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <section id="inicio" className="min-h-screen bg-mata" />
        {NAV.map((n) => (
          <section key={n.href} id={n.href.slice(1)} className="min-h-screen" />
        ))}
      </main>
      <MobileBookBar />
      <WhatsAppFab />
    </BookingProvider>
  );
}
