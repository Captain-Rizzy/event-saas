import type { EventSettings } from "../../../../drizzle/schema";

interface Props {
  settings: EventSettings;
}

export default function AboutSection({ settings }: Props) {
  return (
    <section id="about" className="py-24 md:py-32 bg-onyx-950 relative overflow-hidden">
      {/* Background ornament */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
      </div>

      <div className="container relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Section label */}
          <p className="font-display text-xs tracking-[0.4em] uppercase text-gold-500 mb-4">
            About the Event
          </p>

          {/* Decorative line */}
          <div className="deco-divider max-w-xs mx-auto mb-8">
            <span className="text-gold-500/60 text-sm">◆</span>
          </div>

          {/* Title */}
          <h2 className="section-title text-foreground mb-6">
            {settings.eventName}
          </h2>

          {settings.theme && (
            <p className="section-subtitle mb-10">{settings.theme}</p>
          )}

          {/* About text */}
          {settings.aboutText && (
            <div className="relative p-8 md:p-12 border border-gold-500/20 bg-onyx-900/50">
              {/* Corner ornaments */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-gold-500/50" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-gold-500/50" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-gold-500/50" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-gold-500/50" />

              <p className="font-serif text-xl md:text-2xl leading-relaxed text-onyx-200 italic">
                {settings.aboutText}
              </p>
            </div>
          )}

          {/* Event details grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12">
            {settings.eventDate && (
              <div className="p-6 border border-gold-500/20 bg-onyx-900/30 group hover:border-gold-500/50 transition-colors">
                <div className="text-gold-500 mb-3">
                  <svg className="w-6 h-6 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="font-display text-xs tracking-[0.2em] uppercase text-gold-500/70 mb-2">Date</p>
                <p className="font-serif text-lg text-foreground">
                  {new Date(settings.eventDate).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            )}

            {settings.venue && (
              <div className="p-6 border border-gold-500/20 bg-onyx-900/30 group hover:border-gold-500/50 transition-colors">
                <div className="text-gold-500 mb-3">
                  <svg className="w-6 h-6 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <p className="font-display text-xs tracking-[0.2em] uppercase text-gold-500/70 mb-2">Venue</p>
                <p className="font-serif text-lg text-foreground">{settings.venue}</p>
              </div>
            )}

            {settings.theme && (
              <div className="p-6 border border-gold-500/20 bg-onyx-900/30 group hover:border-gold-500/50 transition-colors">
                <div className="text-gold-500 mb-3">
                  <svg className="w-6 h-6 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
                <p className="font-display text-xs tracking-[0.2em] uppercase text-gold-500/70 mb-2">Theme</p>
                <p className="font-serif text-lg text-foreground italic">{settings.theme}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
