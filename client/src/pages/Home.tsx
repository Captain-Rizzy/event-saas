import { trpc } from "@/lib/trpc";
import HeroSection from "@/components/public/HeroSection";
import AboutSection from "@/components/public/AboutSection";
import TicketsSection from "@/components/public/TicketsSection";
import SponsorshipSection from "@/components/public/SponsorshipSection";
import GallerySection from "@/components/public/GallerySection";
import ContactSection from "@/components/public/ContactSection";
import WhatsAppButton from "@/components/public/WhatsAppButton";
import PublicNavbar from "@/components/public/PublicNavbar";

function Footer() {
  return (
    <footer className="bg-onyx-950 border-t border-gold-500/20 py-8">
      <div className="container text-center">
        <div className="deco-divider max-w-xs mx-auto mb-6">
          <span className="text-gold-500/40 text-sm">◆</span>
        </div>
        <p className="font-display text-xs tracking-[0.3em] uppercase text-onyx-600">
          © {new Date().getFullYear()} · All Rights Reserved
        </p>
        <p className="font-serif text-xs text-onyx-700 italic mt-2">
          Powered by EventFlow
        </p>
      </div>
    </footer>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-onyx-950 flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-2 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="font-display text-gold-500 tracking-[0.3em] text-xs uppercase">Loading</p>
      </div>
    </div>
  );
}

export default function Home() {
  const { data: settings, isLoading } = trpc.event.getSettings.useQuery();

  if (isLoading) return <LoadingSkeleton />;

  if (!settings) {
    return (
      <div className="min-h-screen bg-onyx-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gold-500/40 text-6xl mb-6">◆</div>
          <h1 className="font-display text-2xl text-foreground tracking-widest uppercase mb-4">
            Event Coming Soon
          </h1>
          <p className="font-serif text-onyx-400 italic">
            Check back soon for more details.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar settings={settings} />

      {settings.showHero && <HeroSection settings={settings} />}
      {settings.showAbout && <AboutSection settings={settings} />}
      {settings.showTickets && <TicketsSection />}
      {settings.showSponsorship && <SponsorshipSection />}
      {settings.showGallery && <GallerySection />}
      {settings.showContact && <ContactSection />}

      <Footer />

      {settings.whatsappEnabled && settings.whatsappNumber && (
        <WhatsAppButton
          number={settings.whatsappNumber}
          message={settings.whatsappMessage ?? "Hello, I'd like to know more about this event."}
        />
      )}
    </div>
  );
}
