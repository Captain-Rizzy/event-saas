import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import type { ContactItem } from "../../../../drizzle/schema";

const ICON_OPTIONS = [
  { value: "phone", label: "Phone" },
  { value: "mail", label: "Email" },
  { value: "map-pin", label: "Location" },
  { value: "instagram", label: "Instagram" },
  { value: "twitter", label: "Twitter / X" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube" },
  { value: "globe", label: "Website" },
  { value: "link", label: "Other Link" },
];

interface ContactForm {
  label: string;
  value: string;
  url: string;
  icon: string;
  isVisible: boolean;
  sortOrder: string;
}

const emptyForm: ContactForm = { label: "", value: "", url: "", icon: "link", isVisible: true, sortOrder: "0" };

function ContactModal({ contact, onClose, onSave, saving }: {
  contact: ContactItem | null; onClose: () => void; onSave: (f: ContactForm) => void; saving: boolean;
}) {
  const [form, setForm] = useState<ContactForm>(
    contact ? {
      label: contact.label, value: contact.value, url: contact.url ?? "",
      icon: contact.icon, isVisible: contact.isVisible, sortOrder: String(contact.sortOrder),
    } : emptyForm
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-onyx-900 border border-gold-500/30 p-8 max-h-[90vh] overflow-y-auto">
        <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-gold-500/60" />
        <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-gold-500/60" />
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-gold-500/60" />
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-gold-500/60" />
        <button onClick={onClose} className="absolute top-4 right-4 text-onyx-400 hover:text-gold-400">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <h3 className="font-display text-lg text-gold-400 tracking-widest uppercase mb-6">{contact ? "Edit Contact" : "New Contact"}</h3>
        <div className="space-y-4">
          <div>
            <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Icon</label>
            <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors">
              {ICON_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Label *</label>
            <input type="text" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
              placeholder="Phone Number" />
          </div>
          <div>
            <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Display Value *</label>
            <input type="text" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
              placeholder="+1 (555) 000-0000" />
          </div>
          <div>
            <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">URL (optional)</label>
            <input type="text" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
              placeholder="tel:+15550000000 or https://..." />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Sort Order</label>
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="w-24 bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors" />
            </div>
            <label className="flex items-center gap-3 cursor-pointer mt-5">
              <button type="button" onClick={() => setForm({ ...form, isVisible: !form.isVisible })}
                className={`relative w-10 h-5 transition-colors ${form.isVisible ? "bg-gold-500" : "bg-onyx-700"}`}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white transition-transform ${form.isVisible ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
              <span className="font-display text-xs tracking-widests uppercase text-onyx-400">Visible</span>
            </label>
          </div>
          <button onClick={() => onSave(form)} disabled={saving || !form.label || !form.value}
            className="btn-press w-full py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors disabled:opacity-50">
            {saving ? "Saving..." : contact ? "Update Contact" : "Add Contact"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminContacts() {
  const { data: contacts, isLoading } = trpc.contacts.listAllContacts.useQuery();
  const utils = trpc.useUtils();
  const [editContact, setEditContact] = useState<ContactItem | null | "new">(null);

  const createContact = trpc.contacts.createContact.useMutation({
    onSuccess: () => { toast.success("Contact added"); utils.contacts.listAllContacts.invalidate(); setEditContact(null); },
    onError: (err) => toast.error(err.message),
  });
  const updateContact = trpc.contacts.updateContact.useMutation({
    onSuccess: () => { toast.success("Contact updated"); utils.contacts.listAllContacts.invalidate(); setEditContact(null); },
    onError: (err) => toast.error(err.message),
  });
  const deleteContact = trpc.contacts.deleteContact.useMutation({
    onSuccess: () => { toast.success("Contact deleted"); utils.contacts.listAllContacts.invalidate(); },
    onError: (err) => toast.error(err.message),
  });
  const toggleVisibility = trpc.contacts.toggleVisibility.useMutation({
    onSuccess: () => utils.contacts.listAllContacts.invalidate(),
    onError: (err) => toast.error(err.message),
  });

  const handleSave = (form: ContactForm) => {
    const iconToType = (icon: string): "phone" | "email" | "location" | "social" | "website" | "other" => {
      if (icon === "phone") return "phone";
      if (icon === "mail") return "email";
      if (icon === "map-pin") return "location";
      if (["instagram","twitter","facebook","linkedin","youtube"].includes(icon)) return "social";
      if (icon === "globe") return "website";
      return "other";
    };
    const data = {
      label: form.label, value: form.value, url: form.url || null,
      icon: form.icon, type: iconToType(form.icon), isVisible: form.isVisible, sortOrder: parseInt(form.sortOrder) || 0,
    };
    if (editContact && editContact !== "new") updateContact.mutate({ id: editContact.id, ...data });
    else createContact.mutate(data);
  };

  return (
    <AdminLayout title="Contact Items">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="font-serif text-onyx-400 italic text-sm">{contacts?.length ?? 0} contact item(s)</p>
          <button onClick={() => setEditContact("new")} className="btn-press px-6 py-3 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors">
            + Add Contact
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="h-16 bg-onyx-800/50 animate-shimmer" />)}</div>
        ) : contacts && contacts.length > 0 ? (
          <div className="space-y-3">
            {contacts.map((c) => (
              <div key={c.id} className={`bg-onyx-900 border p-4 flex items-center justify-between gap-4 ${c.isVisible ? "border-gold-500/20" : "border-onyx-700/50 opacity-60"}`}>
                <div className="min-w-0 flex items-center gap-3">
                  <span className="font-display text-xs tracking-widests uppercase text-gold-500/60 bg-gold-500/10 px-2 py-1">{c.icon}</span>
                  <div className="min-w-0">
                    <p className="font-display text-xs tracking-widests uppercase text-foreground">{c.label}</p>
                    <p className="font-serif text-sm text-onyx-400 truncate">{c.value}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleVisibility.mutate({ id: c.id, isVisible: !c.isVisible })}
                    className={`px-3 py-1.5 border font-display text-xs tracking-widests uppercase transition-colors ${
                      c.isVisible ? "border-onyx-600 text-onyx-400 hover:border-onyx-500" : "border-green-500/40 text-green-400 hover:border-green-500/60"
                    }`}>
                    {c.isVisible ? "Hide" : "Show"}
                  </button>
                  <button onClick={() => setEditContact(c)} className="px-3 py-1.5 border border-gold-500/30 text-gold-400 font-display text-xs tracking-widests uppercase hover:border-gold-500/60 transition-colors">Edit</button>
                  <button onClick={() => { if (confirm("Delete?")) deleteContact.mutate({ id: c.id }); }}
                    className="px-3 py-1.5 border border-red-500/30 text-red-400 font-display text-xs tracking-widests uppercase hover:border-red-500/60 transition-colors">Del</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-gold-500/20">
            <p className="font-serif text-onyx-400 italic mb-4">No contact items yet.</p>
            <button onClick={() => setEditContact("new")} className="btn-press px-8 py-3 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors">Add First Contact</button>
          </div>
        )}
      </div>
      {editContact !== null && (
        <ContactModal contact={editContact === "new" ? null : editContact} onClose={() => setEditContact(null)} onSave={handleSave}
          saving={createContact.isPending || updateContact.isPending} />
      )}
    </AdminLayout>
  );
}
