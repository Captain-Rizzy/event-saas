import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import type { SponsorshipPackage } from "../../../../drizzle/schema";

function ApplicationModal({
  pkg,
  onClose,
}: {
  pkg: SponsorshipPackage | null;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const submitApplication = trpc.sponsorships.submitApplication.useMutation({
    onSuccess: () => {
      setSubmitted(true);
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.companyName.trim()) errs.companyName = "Company name is required";
    if (!form.contactName.trim()) errs.contactName = "Contact name is required";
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
    submitApplication.mutate({
      packageId: pkg?.id,
      packageName: pkg?.name,
      ...form,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-onyx-900 border border-gold-500/30 p-8 animate-fade-in-up max-h-[90vh] overflow-y-auto">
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

        {submitted ? (
          <div className="text-center py-8">
            <div className="text-gold-500 text-5xl mb-4">◆</div>
            <h3 className="font-display text-xl text-gold-400 tracking-widest uppercase mb-3">
              Application Received
            </h3>
            <p className="font-serif text-onyx-300 italic">
              Thank you for your interest. Our team will review your application and be in touch shortly.
            </p>
            <button
              onClick={onClose}
              className="btn-press mt-8 px-8 py-3 border border-gold-500/50 text-gold-400 font-display text-xs tracking-[0.2em] uppercase hover:border-gold-400 transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <h3 className="font-display text-xl text-gold-400 tracking-widest uppercase mb-1">
              Sponsorship Application
            </h3>
            {pkg && (
              <p className="font-serif text-onyx-300 italic mb-6">
                {pkg.name} — ${Number(pkg.price).toLocaleString()}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
                  placeholder="Acme Corporation"
                />
                {errors.companyName && <p className="text-red-400 text-xs mt-1">{errors.companyName}</p>}
              </div>

              <div>
                <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
                  placeholder="Jane Smith"
                />
                {errors.contactName && <p className="text-red-400 text-xs mt-1">{errors.contactName}</p>}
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
                  placeholder="jane@company.com"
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

              <div>
                <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-1">
                  Message
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={3}
                  className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors resize-none"
                  placeholder="Tell us about your company and sponsorship goals..."
                />
              </div>

              <button
                type="submit"
                disabled={submitApplication.isPending}
                className="btn-press w-full py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors disabled:opacity-50"
              >
                {submitApplication.isPending ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function SponsorshipSection() {
  const { data: packages, isLoading } = trpc.sponsorships.listPackages.useQuery();
  const [selectedPackage, setSelectedPackage] = useState<SponsorshipPackage | null | "general">(null);

  return (
    <section id="sponsorship" className="py-24 md:py-32 bg-onyx-950 relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
      </div>

      <div className="container relative z-10">
        <div className="text-center mb-16">
          <p className="font-display text-xs tracking-[0.4em] uppercase text-gold-500 mb-4">
            Partner With Us
          </p>
          <div className="deco-divider max-w-xs mx-auto mb-6">
            <span className="text-gold-500/60 text-sm">◆</span>
          </div>
          <h2 className="section-title text-foreground mb-4">Sponsorship Packages</h2>
          <p className="section-subtitle">Elevate your brand at our premier event</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-onyx-800/50 animate-shimmer" />
            ))}
          </div>
        ) : packages && packages.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {packages.map((pkg, idx) => {
                const benefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
                return (
                  <div key={pkg.id} className="relative card-deco p-8 flex flex-col group">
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

                    <button
                      onClick={() => setSelectedPackage(pkg)}
                      className="btn-press w-full py-3 border border-gold-500/50 text-gold-400 font-display text-xs tracking-[0.2em] uppercase hover:border-gold-400 hover:text-gold-300 transition-colors"
                    >
                      Apply Now
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="text-center">
              <p className="font-serif text-onyx-400 italic mb-4">
                Looking for a custom sponsorship arrangement?
              </p>
              <button
                onClick={() => setSelectedPackage("general")}
                className="btn-press px-8 py-3 border border-gold-500/30 text-gold-500/70 font-display text-xs tracking-[0.2em] uppercase hover:border-gold-500/60 hover:text-gold-400 transition-colors"
              >
                Enquire About Custom Packages
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <p className="font-serif text-onyx-400 italic text-lg mb-6">
              Sponsorship packages will be announced soon.
            </p>
            <button
              onClick={() => setSelectedPackage("general")}
              className="btn-press px-8 py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors"
            >
              Express Interest
            </button>
          </div>
        )}
      </div>

      {selectedPackage !== null && (
        <ApplicationModal
          pkg={selectedPackage === "general" ? null : selectedPackage}
          onClose={() => setSelectedPackage(null)}
        />
      )}
    </section>
  );
}
