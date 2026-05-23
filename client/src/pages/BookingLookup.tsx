import { useState } from "react";
import { useLocation, Link } from "wouter";

export default function BookingLookup() {
  const [code, setCode] = useState("");
  const [, navigate] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (cleaned) {
      navigate(`/booking/${cleaned}`);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/">
            <span className="font-display text-xs tracking-[0.3em] uppercase text-gold-500/60 hover:text-gold-400 transition-colors cursor-pointer">
              ← Back to Event
            </span>
          </Link>
        </div>

        <div className="relative bg-onyx-900 border border-gold-500/30 p-8 md:p-12">
          <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-gold-500/60" />
          <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-gold-500/60" />
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-gold-500/60" />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-gold-500/60" />

          <div className="text-center mb-8">
            <div className="text-gold-500 text-3xl mb-4">◆</div>
            <h1 className="font-display text-2xl text-foreground tracking-widest uppercase mb-2">
              My Ticket
            </h1>
            <p className="font-serif text-onyx-400 italic">
              Enter your booking code to view your ticket status
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-2">
                Booking Code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="CSA-XXXX"
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-4 font-display text-xl text-center tracking-[0.3em] focus:outline-none focus:border-gold-500/60 transition-colors placeholder:text-onyx-600 placeholder:text-base placeholder:tracking-widest"
                maxLength={8}
              />
            </div>

            <button
              type="submit"
              disabled={!code.trim()}
              className="btn-press w-full py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Look Up Booking
            </button>
          </form>

          <p className="text-center font-serif text-onyx-500 italic text-xs mt-6">
            Your booking code was sent to your email after purchase.
            <br />Format: CSA-XXXX
          </p>
        </div>
      </div>
    </div>
  );
}
