import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function Toggle({ label, description, checked, onChange }: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gold-500/10 last:border-0">
      <div>
        <p className="font-display text-xs tracking-[0.15em] uppercase text-foreground">{label}</p>
        {description && <p className="font-serif text-xs text-onyx-500 italic mt-0.5">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 transition-colors duration-200 ${checked ? "bg-gold-500" : "bg-onyx-700"}`}
      >
        <span
          className={`absolute top-1 w-4 h-4 bg-white transition-transform duration-200 ${
            checked ? "translate-x-7" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function AdminSettings() {
  const { data: settings, isLoading } = trpc.event.getSettings.useQuery();
  const utils = trpc.useUtils();

  const [sections, setSections] = useState({
    showHero: true,
    showAbout: true,
    showTickets: true,
    showSponsorship: true,
    showGallery: true,
    showContact: true,
    showCountdown: true,
  });

  const [whatsapp, setWhatsapp] = useState({
    whatsappEnabled: true,
    whatsappNumber: "",
    whatsappMessage: "",
  });

  useEffect(() => {
    if (settings) {
      setSections({
        showHero: settings.showHero,
        showAbout: settings.showAbout,
        showTickets: settings.showTickets,
        showSponsorship: settings.showSponsorship,
        showGallery: settings.showGallery,
        showContact: settings.showContact,
        showCountdown: settings.showCountdown,
      });
      setWhatsapp({
        whatsappEnabled: settings.whatsappEnabled,
        whatsappNumber: settings.whatsappNumber ?? "",
        whatsappMessage: settings.whatsappMessage ?? "",
      });
    }
  }, [settings]);

  const updateSettings = trpc.event.updateSettings.useMutation({
    onSuccess: () => {
      toast.success("Settings saved");
      utils.event.getSettings.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSectionToggle = (key: keyof typeof sections, value: boolean) => {
    const updated = { ...sections, [key]: value };
    setSections(updated);
    updateSettings.mutate({ [key]: value });
  };

  const handleWhatsappSave = () => {
    updateSettings.mutate(whatsapp);
  };

  if (isLoading) {
    return (
      <AdminLayout title="Site Settings">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Site Settings">
      <div className="max-w-2xl space-y-8">
        {/* Section Toggles */}
        <div className="bg-onyx-900 border border-gold-500/20 p-6">
          <h2 className="font-display text-sm tracking-[0.2em] uppercase text-gold-400 mb-2">Website Sections</h2>
          <p className="font-serif text-xs text-onyx-500 italic mb-6">
            Toggle individual sections on or off. Changes take effect immediately.
          </p>
          <div>
            <Toggle
              label="Hero Section"
              description="Main banner with event name, date, and countdown"
              checked={sections.showHero}
              onChange={(v) => handleSectionToggle("showHero", v)}
            />
            <Toggle
              label="Countdown Timer"
              description="Live countdown displayed in the hero section"
              checked={sections.showCountdown}
              onChange={(v) => handleSectionToggle("showCountdown", v)}
            />
            <Toggle
              label="About Section"
              description="Event description, theme, and details"
              checked={sections.showAbout}
              onChange={(v) => handleSectionToggle("showAbout", v)}
            />
            <Toggle
              label="Tickets Section"
              description="Ticket packages and booking form"
              checked={sections.showTickets}
              onChange={(v) => handleSectionToggle("showTickets", v)}
            />
            <Toggle
              label="Sponsorship Section"
              description="Sponsorship packages and application form"
              checked={sections.showSponsorship}
              onChange={(v) => handleSectionToggle("showSponsorship", v)}
            />
            <Toggle
              label="Gallery Section"
              description="Photo gallery grid"
              checked={sections.showGallery}
              onChange={(v) => handleSectionToggle("showGallery", v)}
            />
            <Toggle
              label="Contact Section"
              description="Contact links and social media"
              checked={sections.showContact}
              onChange={(v) => handleSectionToggle("showContact", v)}
            />
          </div>
        </div>

        {/* WhatsApp */}
        <div className="bg-onyx-900 border border-gold-500/20 p-6">
          <h2 className="font-display text-sm tracking-[0.2em] uppercase text-gold-400 mb-6">WhatsApp Button</h2>
          <div className="space-y-5">
            <Toggle
              label="Enable WhatsApp Button"
              description="Show floating WhatsApp chat button on the public site"
              checked={whatsapp.whatsappEnabled}
              onChange={(v) => setWhatsapp({ ...whatsapp, whatsappEnabled: v })}
            />
            <div>
              <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-2">
                WhatsApp Number
              </label>
              <input
                type="tel"
                value={whatsapp.whatsappNumber}
                onChange={(e) => setWhatsapp({ ...whatsapp, whatsappNumber: e.target.value })}
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif focus:outline-none focus:border-gold-500/60 transition-colors"
                placeholder="+1234567890 (include country code)"
              />
            </div>
            <div>
              <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-2">
                Pre-filled Message
              </label>
              <textarea
                value={whatsapp.whatsappMessage}
                onChange={(e) => setWhatsapp({ ...whatsapp, whatsappMessage: e.target.value })}
                rows={3}
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif focus:outline-none focus:border-gold-500/60 transition-colors resize-none"
                placeholder="Hello, I'd like to know more about this event..."
              />
            </div>
            <button
              onClick={handleWhatsappSave}
              disabled={updateSettings.isPending}
              className="btn-press px-8 py-3 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors disabled:opacity-50"
            >
              {updateSettings.isPending ? "Saving..." : "Save WhatsApp Settings"}
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
