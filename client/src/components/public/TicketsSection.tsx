import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import type { TicketPackage } from "../../../../drizzle/schema";

function BookingModal({
  pkg,
  onClose,
}: {
  pkg: TicketPackage;
  onClose: () => void;
}) {
  const [, navigate] = useLocation();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createBooking = trpc.bookings.create.useMutation({
    onSuccess: (data) => {
      toast.success(`Booking confirmed! Your code: ${data.bookingCode}`);
      navigate(`/booking/${data.bookingCode}`);
      onClose();
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.firstName.trim()) errs.firstName = "First name is required";
    if (!form.lastName.trim()) errs.lastName = "Last name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email";
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    createBooking.mutate({ ticketPackageId: pkg.id, ...form });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-onyx-900 border border-gold-500/30 p-8 animate-fade-in-up">
        {/* Corner ornaments */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-gold-500/60" />
        <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-gold-500/60" />
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-gold-500/60" />
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-gold-500/60" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-onyx-400 hover:text-gold-400 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h3 className="font-display text-xl text-gold-400 tracking-widest uppercase mb-1">
          Reserve Your Seat
        </h3>
        <p className="font-serif text-onyx-300 italic mb-6">{pkg.name} — ${Number(pkg.price).toLocaleString()}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-1">
                First Name *
              </label>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
                placeholder="John"
              />
              {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
                placeholder="Doe"
              />
              {errors.lastName && <p className="text-red-400 text-xs mt-1">{errors.lastName}</p>}
            </div>
          </div>

          <div>
            <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
              placeholder="john@example.com"
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div className="pt-2 border-t border-gold-500/20">
            <div className="flex justify-between items-center mb-4">
              <span className="font-display text-xs tracking-widest uppercase text-onyx-400">Total</span>
              <span className="font-display text-xl text-gold-400">${Number(pkg.price).toLocaleString()}</span>
            </div>
            <p className="font-serif text-xs text-onyx-500 italic mb-4">
              A unique booking code (CSA-XXXX) will be generated. Payment instructions will follow.
            </p>
            <button
              type="submit"
              disabled={createBooking.isPending}
              className="btn-press w-full py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createBooking.isPending ? "Processing..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TicketsSection() {
  const { data: packages, isLoading } = trpc.tickets.listPackages.useQuery();
  const [selectedPackage, setSelectedPackage] = useState<TicketPackage | null>(null);

  return (
    <section id="tickets" className="py-24 md:py-32 bg-background relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
      </div>

      <div className="container relative z-10">
        <div className="text-center mb-16">
          <p className="font-display text-xs tracking-[0.4em] uppercase text-gold-500 mb-4">
            Secure Your Place
          </p>
          <div className="deco-divider max-w-xs mx-auto mb-6">
            <span className="text-gold-500/60 text-sm">◆</span>
          </div>
          <h2 className="section-title text-foreground mb-4">Ticket Packages</h2>
          <p className="section-subtitle">Choose the experience that suits you</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-onyx-800/50 animate-shimmer" />
            ))}
          </div>
        ) : packages && packages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg, idx) => {
              const isSoldOut = pkg.quantity !== null && pkg.sold >= pkg.quantity;
              const benefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
              return (
                <div
                  key={pkg.id}
                  className={`relative card-deco p-8 flex flex-col group ${idx === 1 ? "border-gold-500/50 glow-gold" : ""}`}
                >
                  {idx === 1 && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold-500 text-onyx-950 font-display text-[0.6rem] tracking-[0.2em] uppercase px-4 py-1">
                      Most Popular
                    </div>
                  )}
                  {/* Corner ornaments */}
                  <div className="absolute top-0 left-0 w-5 h-5 border-t border-l border-gold-500/40" />
                  <div className="absolute top-0 right-0 w-5 h-5 border-t border-r border-gold-500/40" />
                  <div className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-gold-500/40" />
                  <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-gold-500/40" />

                  <div className="mb-6">
                    <h3 className="font-display text-lg text-gold-400 tracking-widest uppercase mb-2">
                      {pkg.name}
                    </h3>
                    <div className="text-3xl font-display text-foreground mb-3">
                      ${Number(pkg.price).toLocaleString()}
                    </div>
                    {pkg.description && (
                      <p className="font-serif text-onyx-300 italic text-sm">{pkg.description}</p>
                    )}
                  </div>

                  {benefits.length > 0 && (
                    <ul className="flex-1 space-y-2 mb-8">
                      {benefits.map((benefit, i) => (
                        <li key={i} className="flex items-start gap-2 text-onyx-200 text-sm">
                          <span className="text-gold-500 mt-0.5 shrink-0">◆</span>
                          <span className="font-serif">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {pkg.quantity !== null && (
                    <p className="font-display text-xs tracking-widest uppercase text-onyx-500 mb-4">
                      {isSoldOut ? "Sold Out" : `${pkg.quantity - pkg.sold} remaining`}
                    </p>
                  )}

                  <button
                    onClick={() => !isSoldOut && setSelectedPackage(pkg)}
                    disabled={isSoldOut}
                    className={`btn-press w-full py-3 font-display text-xs tracking-[0.2em] uppercase transition-colors ${
                      isSoldOut
                        ? "bg-onyx-700 text-onyx-500 cursor-not-allowed"
                        : idx === 1
                        ? "bg-gold-500 text-onyx-950 hover:bg-gold-400"
                        : "border border-gold-500/50 text-gold-400 hover:border-gold-400 hover:text-gold-300"
                    }`}
                  >
                    {isSoldOut ? "Sold Out" : "Reserve Now"}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="font-serif text-onyx-400 italic text-lg">
              Ticket packages will be announced soon.
            </p>
          </div>
        )}
      </div>

      {selectedPackage && (
        <BookingModal pkg={selectedPackage} onClose={() => setSelectedPackage(null)} />
      )}
    </section>
  );
}
