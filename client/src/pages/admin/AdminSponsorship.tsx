import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import type { SponsorshipPackage } from "../../../../drizzle/schema";

interface PkgForm {
  name: string;
  price: string;
  description: string;
  benefits: string;
  isActive: boolean;
  sortOrder: string;
}

const emptyForm: PkgForm = { name: "", price: "", description: "", benefits: "", isActive: true, sortOrder: "0" };

function PkgModal({ pkg, onClose, onSave, saving }: { pkg: SponsorshipPackage | null; onClose: () => void; onSave: (f: PkgForm) => void; saving: boolean }) {
  const [form, setForm] = useState<PkgForm>(
    pkg ? {
      name: pkg.name,
      price: String(pkg.price),
      description: pkg.description ?? "",
      benefits: Array.isArray(pkg.benefits) ? pkg.benefits.join("\n") : "",
      isActive: pkg.isActive,
      sortOrder: String(pkg.sortOrder),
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
        <h3 className="font-display text-lg text-gold-400 tracking-widest uppercase mb-6">{pkg ? "Edit Package" : "New Sponsorship Package"}</h3>
        <div className="space-y-4">
          <div>
            <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Package Name *</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors" placeholder="Gold Sponsor" />
          </div>
          <div>
            <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Price ($) *</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors" placeholder="5000" min="0" step="0.01" />
          </div>
          <div>
            <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors resize-none" placeholder="Brief description..." />
          </div>
          <div>
            <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Benefits (one per line)</label>
            <textarea value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} rows={4}
              className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors resize-none"
              placeholder={"Logo on main banner\nVIP table for 10\nSocial media mentions"} />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-1">Sort Order</label>
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors" />
            </div>
            <div className="flex items-end pb-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <button type="button" onClick={() => setForm({ ...form, isActive: !form.isActive })}
                  className={`relative w-10 h-5 transition-colors ${form.isActive ? "bg-gold-500" : "bg-onyx-700"}`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white transition-transform ${form.isActive ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
                <span className="font-display text-xs tracking-widests uppercase text-onyx-400">Active</span>
              </label>
            </div>
          </div>
          <button onClick={() => onSave(form)} disabled={saving || !form.name || !form.price}
            className="btn-press w-full py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors disabled:opacity-50">
            {saving ? "Saving..." : pkg ? "Update Package" : "Create Package"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminSponsorship() {
  const { data: packages, isLoading } = trpc.sponsorships.listAllPackages.useQuery();
  const utils = trpc.useUtils();
  const [editPkg, setEditPkg] = useState<SponsorshipPackage | null | "new">(null);

  const createPackage = trpc.sponsorships.createPackage.useMutation({
    onSuccess: () => { toast.success("Package created"); utils.sponsorships.listAllPackages.invalidate(); setEditPkg(null); },
    onError: (err) => toast.error(err.message),
  });
  const updatePackage = trpc.sponsorships.updatePackage.useMutation({
    onSuccess: () => { toast.success("Package updated"); utils.sponsorships.listAllPackages.invalidate(); setEditPkg(null); },
    onError: (err) => toast.error(err.message),
  });
  const deletePackage = trpc.sponsorships.deletePackage.useMutation({
    onSuccess: () => { toast.success("Package deleted"); utils.sponsorships.listAllPackages.invalidate(); },
    onError: (err) => toast.error(err.message),
  });

  const handleSave = (form: PkgForm) => {
    const data = {
      name: form.name, price: form.price,
      description: form.description || undefined,
      benefits: form.benefits.split("\n").map((b) => b.trim()).filter(Boolean),
      isActive: form.isActive, sortOrder: parseInt(form.sortOrder) || 0,
    };
    if (editPkg && editPkg !== "new") updatePackage.mutate({ id: editPkg.id, ...data });
    else createPackage.mutate(data);
  };

  return (
    <AdminLayout title="Sponsorship Packages">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="font-serif text-onyx-400 italic text-sm">{packages?.length ?? 0} package(s)</p>
          <button onClick={() => setEditPkg("new")} className="btn-press px-6 py-3 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors">
            + New Package
          </button>
        </div>
        {isLoading ? (
          <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="h-20 bg-onyx-800/50 animate-shimmer" />)}</div>
        ) : packages && packages.length > 0 ? (
          <div className="space-y-3">
            {packages.map((pkg) => (
              <div key={pkg.id} className="bg-onyx-900 border border-gold-500/20 p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-display text-sm text-foreground tracking-widest uppercase">{pkg.name}</h3>
                    <span className={`font-display text-xs tracking-widests uppercase px-2 py-0.5 ${pkg.isActive ? "text-green-400 bg-green-400/10" : "text-onyx-500 bg-onyx-700/50"}`}>
                      {pkg.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <span className="font-display text-gold-400 text-sm">${Number(pkg.price).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setEditPkg(pkg)} className="px-4 py-2 border border-gold-500/30 text-gold-400 font-display text-xs tracking-widests uppercase hover:border-gold-500/60 transition-colors">Edit</button>
                  <button onClick={() => { if (confirm("Delete?")) deletePackage.mutate({ id: pkg.id }); }}
                    className="px-4 py-2 border border-red-500/30 text-red-400 font-display text-xs tracking-widests uppercase hover:border-red-500/60 transition-colors">Delete</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-gold-500/20">
            <p className="font-serif text-onyx-400 italic mb-4">No sponsorship packages yet.</p>
            <button onClick={() => setEditPkg("new")} className="btn-press px-8 py-3 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors">Create First Package</button>
          </div>
        )}
      </div>
      {editPkg !== null && (
        <PkgModal pkg={editPkg === "new" ? null : editPkg} onClose={() => setEditPkg(null)} onSave={handleSave}
          saving={createPackage.isPending || updatePackage.isPending} />
      )}
    </AdminLayout>
  );
}
