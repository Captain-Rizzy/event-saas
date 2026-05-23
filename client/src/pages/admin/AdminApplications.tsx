import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import type { SponsorshipApplication } from "../../../../drizzle/schema";

function ApplicationModal({ app, onClose }: { app: SponsorshipApplication; onClose: () => void }) {
  const utils = trpc.useUtils();
  const [notes, setNotes] = useState(app.adminNotes ?? "");

  const updateStatus = trpc.sponsorships.updateApplicationStatus.useMutation({
    onSuccess: () => {
      toast.success("Application status updated");
      utils.sponsorships.listApplications.invalidate();
      onClose();
    },
    onError: (err) => toast.error(err.message),
  });

  const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    pending: { label: "Pending Review", color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30" },
    approved: { label: "Approved", color: "text-green-400", bg: "bg-green-400/10 border-green-400/30" },
    rejected: { label: "Rejected", color: "text-red-400", bg: "bg-red-400/10 border-red-400/30" },
  };
  const status = statusConfig[app.status] ?? statusConfig.pending;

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

        <h3 className="font-display text-lg text-gold-400 tracking-widest uppercase mb-6">Sponsor Application</h3>

        <div className="space-y-3 mb-6">
          {[
            { label: "Company", value: app.companyName },
            { label: "Contact", value: app.contactName },
            { label: "Email", value: app.email },
            { label: "Phone", value: app.phone ?? "—" },
            { label: "Package", value: app.packageName ?? "General Inquiry" },
            { label: "Submitted", value: new Date(app.createdAt).toLocaleString() },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4">
              <span className="font-display text-xs tracking-widests uppercase text-onyx-500 shrink-0">{label}</span>
              <span className="font-serif text-sm text-foreground text-right">{value}</span>
            </div>
          ))}
        </div>

        {app.message && (
          <div className="mb-6 p-4 bg-onyx-800/50 border border-gold-500/10">
            <p className="font-display text-xs tracking-widests uppercase text-onyx-500 mb-2">Message</p>
            <p className="font-serif text-sm text-onyx-200 italic">{app.message}</p>
          </div>
        )}

        <div className="mb-4">
          <p className="font-display text-xs tracking-widests uppercase text-onyx-500 mb-2">Status</p>
          <span className={`inline-block px-4 py-1.5 border font-display text-xs tracking-[0.2em] uppercase ${status.bg} ${status.color}`}>
            {status.label}
          </span>
        </div>

        <div className="mb-6">
          <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-2">Admin Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
            className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors resize-none"
            placeholder="Internal notes..." />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => updateStatus.mutate({ id: app.id, status: "approved", notes })}
            disabled={updateStatus.isPending || app.status === "approved"}
            className="btn-press py-3 bg-green-500/20 border border-green-400/40 text-green-400 font-display text-xs tracking-widests uppercase hover:bg-green-500/30 transition-colors disabled:opacity-40">
            Approve
          </button>
          <button onClick={() => updateStatus.mutate({ id: app.id, status: "rejected", notes })}
            disabled={updateStatus.isPending || app.status === "rejected"}
            className="btn-press py-3 border border-red-400/30 text-red-400 font-display text-xs tracking-widests uppercase hover:border-red-400/60 transition-colors disabled:opacity-40">
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminApplications() {
  const { data: applications, isLoading } = trpc.sponsorships.listApplications.useQuery();
  const [selected, setSelected] = useState<SponsorshipApplication | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const filtered = applications?.filter((a) => filter === "all" || a.status === filter);

  return (
    <AdminLayout title="Sponsor Applications">
      <div className="space-y-6">
        <div className="flex gap-2 flex-wrap">
          {(["all", "pending", "approved", "rejected"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 font-display text-xs tracking-widests uppercase transition-colors ${
                filter === f ? "bg-gold-500 text-onyx-950" : "border border-gold-500/20 text-onyx-400 hover:border-gold-500/40 hover:text-gold-400"
              }`}>
              {f} {f === "all" ? `(${applications?.length ?? 0})` : `(${applications?.filter((a) => a.status === f).length ?? 0})`}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-2">{[1,2,3].map((i) => <div key={i} className="h-16 bg-onyx-800/50 animate-shimmer" />)}</div>
        ) : filtered && filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((app) => (
              <div key={app.id} className="bg-onyx-900 border border-gold-500/20 p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-display text-sm text-foreground tracking-widest uppercase">{app.companyName}</h3>
                    <span className={`font-display text-xs tracking-widests uppercase px-2 py-0.5 ${
                      app.status === "approved" ? "text-green-400 bg-green-400/10" :
                      app.status === "rejected" ? "text-red-400 bg-red-400/10" :
                      "text-yellow-400 bg-yellow-400/10"
                    }`}>{app.status}</span>
                  </div>
                  <p className="font-serif text-xs text-onyx-400">{app.contactName} · {app.email}</p>
                  {app.packageName && <p className="font-serif text-xs text-gold-500/60 italic">{app.packageName}</p>}
                </div>
                <button onClick={() => setSelected(app)}
                  className="shrink-0 px-4 py-2 border border-gold-500/30 text-gold-400 font-display text-xs tracking-widests uppercase hover:border-gold-500/60 transition-colors">
                  Review
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-gold-500/20">
            <p className="font-serif text-onyx-400 italic">{filter !== "all" ? `No ${filter} applications.` : "No applications yet."}</p>
          </div>
        )}
      </div>
      {selected && <ApplicationModal app={selected} onClose={() => setSelected(null)} />}
    </AdminLayout>
  );
}
