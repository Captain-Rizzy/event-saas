import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";

export default function AdminEvent() {
  const { data: settings, isLoading, refetch } = trpc.event.getSettings.useQuery();
  const utils = trpc.useUtils();

  const [form, setForm] = useState({
    eventName: "",
    eventDate: "",
    venue: "",
    theme: "",
    aboutText: "",
    primaryColor: "#D4AF37",
    accentColor: "#000000",
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (settings) {
      setForm({
        eventName: settings.eventName ?? "",
        eventDate: settings.eventDate
          ? new Date(settings.eventDate).toISOString().slice(0, 16)
          : "",
        venue: settings.venue ?? "",
        theme: settings.theme ?? "",
        aboutText: settings.aboutText ?? "",
        primaryColor: settings.primaryColor ?? "#D4AF37",
        accentColor: settings.accentColor ?? "#000000",
      });
      if (settings.logoUrl) setLogoPreview(settings.logoUrl);
    }
  }, [settings]);

  const updateSettings = trpc.event.updateSettings.useMutation({
    onSuccess: () => {
      toast.success("Event details saved successfully");
      utils.event.getSettings.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const uploadFile = trpc.upload.uploadFile.useMutation({
    onSuccess: async (data) => {
      await updateSettings.mutateAsync({ logoUrl: data.url, logoKey: data.key });
      setLogoPreview(data.url);
      setLogoFile(null);
      setUploading(false);
    },
    onError: (err) => {
      toast.error(err.message);
      setUploading(false);
    },
  });

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleLogoUpload = async () => {
    if (!logoFile) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadFile.mutate({
        fileName: logoFile.name,
        fileType: logoFile.type,
        fileData: base64,
        folder: "logos",
      });
    };
    reader.readAsDataURL(logoFile);
  };

  const handleSave = () => {
    updateSettings.mutate({
      ...form,
      eventDate: form.eventDate || null,
    });
  };

  if (isLoading) {
    return (
      <AdminLayout title="Event Details">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Event Details">
      <div className="max-w-3xl space-y-8">
        {/* Basic Info */}
        <div className="bg-onyx-900 border border-gold-500/20 p-6">
          <h2 className="font-display text-sm tracking-[0.2em] uppercase text-gold-400 mb-6">Basic Information</h2>
          <div className="space-y-5">
            <div>
              <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-2">Event Name</label>
              <input
                type="text"
                value={form.eventName}
                onChange={(e) => setForm({ ...form, eventName: e.target.value })}
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif focus:outline-none focus:border-gold-500/60 transition-colors"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-2">Event Date & Time</label>
                <input
                  type="datetime-local"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif focus:outline-none focus:border-gold-500/60 transition-colors"
                />
              </div>
              <div>
                <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-2">Venue</label>
                <input
                  type="text"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif focus:outline-none focus:border-gold-500/60 transition-colors"
                  placeholder="The Royal Ballroom"
                />
              </div>
            </div>
            <div>
              <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-2">Theme / Tagline</label>
              <input
                type="text"
                value={form.theme}
                onChange={(e) => setForm({ ...form, theme: e.target.value })}
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif focus:outline-none focus:border-gold-500/60 transition-colors"
                placeholder="An Evening of Elegance"
              />
            </div>
            <div>
              <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-2">About Text</label>
              <textarea
                value={form.aboutText}
                onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
                rows={5}
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif focus:outline-none focus:border-gold-500/60 transition-colors resize-none"
                placeholder="Describe your event..."
              />
            </div>
          </div>
        </div>

        {/* Branding */}
        <div className="bg-onyx-900 border border-gold-500/20 p-6">
          <h2 className="font-display text-sm tracking-[0.2em] uppercase text-gold-400 mb-6">Branding</h2>

          {/* Logo */}
          <div className="mb-6">
            <label className="block font-display text-xs tracking-widest uppercase text-onyx-400 mb-3">Event Logo</label>
            <div className="flex items-start gap-4">
              <div className="w-24 h-24 bg-onyx-800 border border-gold-500/20 flex items-center justify-center overflow-hidden shrink-0">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="w-full h-full object-contain p-2" />
                ) : (
                  <span className="text-onyx-600 text-xs font-display tracking-widest uppercase">No Logo</span>
                )}
              </div>
              <div className="flex-1 space-y-3">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="btn-press px-4 py-2 border border-gold-500/30 text-gold-400 font-display text-xs tracking-widest uppercase hover:border-gold-500/60 transition-colors"
                >
                  Choose File
                </button>
                {logoFile && (
                  <button
                    onClick={handleLogoUpload}
                    disabled={uploading}
                    className="btn-press ml-3 px-4 py-2 bg-gold-500 text-onyx-950 font-display text-xs tracking-widest uppercase hover:bg-gold-400 transition-colors disabled:opacity-50"
                  >
                    {uploading ? "Uploading..." : "Upload Logo"}
                  </button>
                )}
                <p className="font-serif text-xs text-onyx-500 italic">PNG, JPG, SVG. Recommended: 200×200px</p>
              </div>
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-2">Primary Color (Gold)</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  className="w-12 h-10 bg-transparent border border-gold-500/20 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  className="flex-1 bg-onyx-800 border border-gold-500/20 text-foreground px-3 py-2 font-mono text-sm focus:outline-none focus:border-gold-500/60"
                />
              </div>
            </div>
            <div>
              <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-2">Accent Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.accentColor}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  className="w-12 h-10 bg-transparent border border-gold-500/20 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.accentColor}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  className="flex-1 bg-onyx-800 border border-gold-500/20 text-foreground px-3 py-2 font-mono text-sm focus:outline-none focus:border-gold-500/60"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={updateSettings.isPending}
          className="btn-press px-10 py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors disabled:opacity-50"
        >
          {updateSettings.isPending ? "Saving..." : "Save Event Details"}
        </button>
      </div>
    </AdminLayout>
  );
}
