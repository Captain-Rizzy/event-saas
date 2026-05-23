import { useState, useEffect } from "react";
import { Link } from "wouter";
import type { EventSettings } from "../../../../drizzle/schema";

interface Props {
  settings: EventSettings;
}

export default function PublicNavbar({ settings }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navLinks = [
    { label: "Home", href: "#hero", show: settings.showHero },
    { label: "About", href: "#about", show: settings.showAbout },
    { label: "Tickets", href: "#tickets", show: settings.showTickets },
    { label: "Sponsors", href: "#sponsorship", show: settings.showSponsorship },
    { label: "Gallery", href: "#gallery", show: settings.showGallery },
    { label: "Contact", href: "#contact", show: settings.showContact },
  ].filter((l) => l.show);

  const scrollTo = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-onyx-950/95 backdrop-blur-md border-b border-gold-500/20 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="container flex items-center justify-between">
        {/* Logo / Event Name */}
        <button onClick={() => scrollTo("#hero")} className="flex items-center gap-3 group">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.eventName}
              className="h-10 w-auto object-contain"
            />
          ) : (
            <div className="flex flex-col leading-none">
              <span className="font-display text-gold-500 text-lg tracking-[0.15em] uppercase group-hover:text-gold-300 transition-colors">
                {settings.eventName}
              </span>
            </div>
          )}
        </button>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="font-display text-xs tracking-[0.2em] uppercase text-onyx-300 hover:text-gold-400 transition-colors duration-200"
            >
              {link.label}
            </button>
          ))}
          <Link href="/booking-lookup">
            <span className="font-display text-xs tracking-[0.2em] uppercase text-onyx-300 hover:text-gold-400 transition-colors duration-200 cursor-pointer">
              My Ticket
            </span>
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span
            className={`block w-6 h-0.5 bg-gold-500 transition-transform duration-200 ${menuOpen ? "rotate-45 translate-y-2" : ""}`}
          />
          <span
            className={`block w-6 h-0.5 bg-gold-500 transition-opacity duration-200 ${menuOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`block w-6 h-0.5 bg-gold-500 transition-transform duration-200 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`}
          />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-onyx-950/98 backdrop-blur-md border-t border-gold-500/20 py-4">
          <div className="container flex flex-col gap-4">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="font-display text-xs tracking-[0.2em] uppercase text-onyx-300 hover:text-gold-400 transition-colors text-left py-2"
              >
                {link.label}
              </button>
            ))}
            <Link href="/booking-lookup">
              <span className="font-display text-xs tracking-[0.2em] uppercase text-onyx-300 hover:text-gold-400 transition-colors text-left py-2 cursor-pointer block">
                My Ticket
              </span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
