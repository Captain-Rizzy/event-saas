import { useEffect, useState } from "react";
import type { EventSettings } from "../../../../drizzle/schema";

interface Props {
  settings: EventSettings;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function useCountdown(targetDate: Date | null): TimeLeft | null {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (!targetDate) return;

    const calculate = () => {
      const diff = targetDate.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    calculate();
    const timer = setInterval(calculate, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative deco-corner w-20 h-20 md:w-24 md:h-24 flex items-center justify-center bg-onyx-900/80 border border-gold-500/30">
        <span className="font-display text-3xl md:text-4xl font-bold text-gold-400">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="font-display text-[0.6rem] tracking-[0.3em] uppercase text-onyx-400">
        {label}
      </span>
    </div>
  );
}

export default function HeroSection({ settings }: Props) {
  const eventDate = settings.eventDate ? new Date(settings.eventDate) : null;
  const timeLeft = useCountdown(eventDate);

  const scrollToTickets = () => {
    document.querySelector("#tickets")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-deco-pattern"
      style={{
        background: `radial-gradient(ellipse at center, oklch(12% 0.01 260) 0%, oklch(4% 0.005 260) 70%)`,
      }}
    >
      {/* Geometric background lines */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-b from-transparent to-gold-500/30" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-t from-transparent to-gold-500/30" />
        <div className="absolute top-1/2 left-0 -translate-y-1/2 h-px w-32 bg-gradient-to-r from-transparent to-gold-500/30" />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 h-px w-32 bg-gradient-to-l from-transparent to-gold-500/30" />
        {/* Corner ornaments */}
        <div className="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-gold-500/20" />
        <div className="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-gold-500/20" />
        <div className="absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-gold-500/20" />
        <div className="absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-gold-500/20" />
      </div>

      <div className="container relative z-10 text-center px-4 py-24 pt-32">
        {/* Logo */}
        {settings.logoUrl && (
          <div className="mb-8 animate-fade-in">
            <img
              src={settings.logoUrl}
              alt={settings.eventName}
              className="h-20 w-auto object-contain mx-auto"
            />
          </div>
        )}

        {/* Theme / Tagline */}
        {settings.theme && (
          <p className="section-subtitle mb-4 animate-fade-in-up">
            {settings.theme}
          </p>
        )}

        {/* Event Name */}
        <h1 className="section-title text-gold-gradient mb-6 animate-fade-in-up delay-100">
          {settings.eventName}
        </h1>

        {/* Decorative divider */}
        <div className="deco-divider max-w-sm mx-auto mb-8 animate-fade-in-up delay-200">
          <span className="text-gold-500 text-lg">◆</span>
        </div>

        {/* Event details */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-12 animate-fade-in-up delay-300">
          {eventDate && (
            <div className="flex items-center gap-2 text-onyx-300">
              <svg className="w-4 h-4 text-gold-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="font-serif text-lg">
                {eventDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          )}
          {settings.venue && (
            <div className="hidden sm:block w-px h-4 bg-gold-500/30" />
          )}
          {settings.venue && (
            <div className="flex items-center gap-2 text-onyx-300">
              <svg className="w-4 h-4 text-gold-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="font-serif text-lg">{settings.venue}</span>
            </div>
          )}
        </div>

        {/* Countdown Timer */}
        {settings.showCountdown && timeLeft && eventDate && eventDate > new Date() && (
          <div className="mb-12 animate-fade-in-up delay-400">
            <p className="font-display text-xs tracking-[0.3em] uppercase text-gold-500/70 mb-6">
              Countdown to the Event
            </p>
            <div className="flex items-start justify-center gap-4 md:gap-8">
              <CountdownUnit value={timeLeft.days} label="Days" />
              <span className="font-display text-3xl text-gold-500/40 mt-6">:</span>
              <CountdownUnit value={timeLeft.hours} label="Hours" />
              <span className="font-display text-3xl text-gold-500/40 mt-6">:</span>
              <CountdownUnit value={timeLeft.minutes} label="Minutes" />
              <span className="font-display text-3xl text-gold-500/40 mt-6">:</span>
              <CountdownUnit value={timeLeft.seconds} label="Seconds" />
            </div>
          </div>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-500">
          <button
            onClick={scrollToTickets}
            className="btn-press px-10 py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors duration-200 glow-gold"
          >
            Get Your Tickets
          </button>
          <button
            onClick={() => document.querySelector("#about")?.scrollIntoView({ behavior: "smooth" })}
            className="btn-press px-10 py-4 border border-gold-500/50 text-gold-400 font-display text-xs tracking-[0.2em] uppercase hover:border-gold-400 hover:text-gold-300 transition-colors duration-200"
          >
            Learn More
          </button>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <span className="font-display text-[0.6rem] tracking-[0.3em] uppercase text-onyx-500">Scroll</span>
        <svg className="w-4 h-4 text-gold-500/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </section>
  );
}
