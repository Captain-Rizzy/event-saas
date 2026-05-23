import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import type { Booking } from "../../../../drizzle/schema";

function BookingDetailModal({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const utils = trpc.useUtils();
  const [notes, setNotes] = useState(booking.paymentNotes ?? "");

  const updateStatus = trpc.bookings.updatePaymentStatus.useMutation({
    onSuccess: () => {
      toast.success("Payment status updated");
      utils.bookings.listAll.invalidate();
      onClose();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleStatus = (status: "pending" | "cleared" | "rejected") => {
    updateStatus.mutate({ id: booking.id, status, notes });
  };

  const statusConfig = {
    pending: { label: "Awaiting Payment", color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30" },
    cleared: { label: "Payment Cleared", color: "text-green-400", bg: "bg-green-400/10 border-green-400/30" },
    rejected: { label: "Payment Rejected", color: "text-red-400", bg: "bg-red-400/10 border-red-400/30" },
  };

  const status = statusConfig[booking.paymentStatus];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-onyx-900 border border-gold-500/30 p-8 max-h-[90vh] overflow-y-auto">
        <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-gold-500/60" />
        <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-gold-500/60" />
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-gold-500/60" />
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-gold-500/60" />

        <button onClick={onClose} className="absolute top-4 right-4 text-onyx-400 hover:text-gold-400 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="mb-6">
          <p className="font-display text-xs tracking-[0.4em] uppercase text-gold-500/60 mb-1">Booking</p>
          <h3 className="font-display text-2xl text-gold-400 tracking-[0.3em]">{booking.bookingCode}</h3>
        </div>

        <div className="space-y-3 mb-6">
          {[
            { label: "Name", value: `${booking.firstName} ${booking.lastName}` },
            { label: "Email", value: booking.email },
            { label: "Phone", value: booking.phone ?? "—" },
            { label: "Package", value: booking.ticketPackageName },
            { label: "Amount", value: `$${Number(booking.ticketPackagePrice).toLocaleString()}` },
            { label: "Booked", value: new Date(booking.createdAt).toLocaleString() },
            { label: "Downloaded", value: booking.ticketDownloaded ? `Yes — ${booking.ticketDownloadedAt ? new Date(booking.ticketDownloadedAt).toLocaleString() : ""}` : "No" },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4">
              <span className="font-display text-xs tracking-widests uppercase text-onyx-500 shrink-0">{label}</span>
              <span className="font-serif text-sm text-foreground text-right">{value}</span>
            </div>
          ))}
        </div>

        {/* Current status */}
        <div className="mb-6">
          <p className="font-display text-xs tracking-widests uppercase text-onyx-500 mb-2">Current Status</p>
          <span className={`inline-block px-4 py-1.5 border font-display text-xs tracking-[0.2em] uppercase ${status.bg} ${status.color}`}>
            {status.label}
          </span>
        </div>

        {/* Notes */}
        <div className="mb-6">
          <label className="block font-display text-xs tracking-widests uppercase text-onyx-400 mb-2">Admin Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-3 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors resize-none"
            placeholder="Payment reference, notes..."
          />
        </div>

        {/* Actions */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => handleStatus("pending")}
            disabled={updateStatus.isPending || booking.paymentStatus === "pending"}
            className="btn-press py-3 border border-yellow-400/30 text-yellow-400 font-display text-xs tracking-widests uppercase hover:border-yellow-400/60 transition-colors disabled:opacity-40"
          >
            Pending
          </button>
          <button
            onClick={() => handleStatus("cleared")}
            disabled={updateStatus.isPending || booking.paymentStatus === "cleared"}
            className="btn-press py-3 bg-green-500/20 border border-green-400/40 text-green-400 font-display text-xs tracking-widests uppercase hover:bg-green-500/30 transition-colors disabled:opacity-40"
          >
            Clear Payment
          </button>
          <button
            onClick={() => handleStatus("rejected")}
            disabled={updateStatus.isPending || booking.paymentStatus === "rejected"}
            className="btn-press py-3 border border-red-400/30 text-red-400 font-display text-xs tracking-widests uppercase hover:border-red-400/60 transition-colors disabled:opacity-40"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminBookings() {
  const { data: bookings, isLoading } = trpc.bookings.listAll.useQuery();
  const [selected, setSelected] = useState<Booking | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "cleared" | "rejected">("all");
  const [search, setSearch] = useState("");

  const filtered = bookings?.filter((b) => {
    const matchStatus = filter === "all" || b.paymentStatus === filter;
    const matchSearch =
      !search ||
      b.bookingCode.toLowerCase().includes(search.toLowerCase()) ||
      b.email.toLowerCase().includes(search.toLowerCase()) ||
      `${b.firstName} ${b.lastName}`.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <AdminLayout title="Bookings">
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code, name, or email..."
            className="flex-1 bg-onyx-800 border border-gold-500/20 text-foreground px-4 py-2.5 font-serif text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
          />
          <div className="flex gap-2">
            {(["all", "pending", "cleared", "rejected"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 font-display text-xs tracking-widests uppercase transition-colors ${
                  filter === f
                    ? "bg-gold-500 text-onyx-950"
                    : "border border-gold-500/20 text-onyx-400 hover:border-gold-500/40 hover:text-gold-400"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total", value: bookings?.length ?? 0, color: "text-foreground" },
            { label: "Cleared", value: bookings?.filter((b) => b.paymentStatus === "cleared").length ?? 0, color: "text-green-400" },
            { label: "Pending", value: bookings?.filter((b) => b.paymentStatus === "pending").length ?? 0, color: "text-yellow-400" },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-onyx-900 border border-gold-500/20 p-4 text-center">
              <p className={`font-display text-2xl ${color}`}>{value}</p>
              <p className="font-display text-xs tracking-widests uppercase text-onyx-500">{label}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-14 bg-onyx-800/50 animate-shimmer" />)}
          </div>
        ) : filtered && filtered.length > 0 ? (
          <div className="border border-gold-500/20 overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-gold-500/20 bg-onyx-900/50">
                  <th className="text-left p-3 font-display text-xs tracking-widests uppercase text-onyx-500">Code</th>
                  <th className="text-left p-3 font-display text-xs tracking-widests uppercase text-onyx-500">Name</th>
                  <th className="text-left p-3 font-display text-xs tracking-widests uppercase text-onyx-500 hidden md:table-cell">Email</th>
                  <th className="text-left p-3 font-display text-xs tracking-widests uppercase text-onyx-500 hidden lg:table-cell">Package</th>
                  <th className="text-left p-3 font-display text-xs tracking-widests uppercase text-onyx-500">Amount</th>
                  <th className="text-left p-3 font-display text-xs tracking-widests uppercase text-onyx-500">Status</th>
                  <th className="text-left p-3 font-display text-xs tracking-widests uppercase text-onyx-500"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id} className="border-b border-gold-500/10 hover:bg-gold-500/5 transition-colors">
                    <td className="p-3 font-display text-xs text-gold-400 tracking-widests">{b.bookingCode}</td>
                    <td className="p-3 font-serif text-sm text-foreground">{b.firstName} {b.lastName}</td>
                    <td className="p-3 font-serif text-xs text-onyx-300 hidden md:table-cell">{b.email}</td>
                    <td className="p-3 font-serif text-xs text-onyx-300 hidden lg:table-cell">{b.ticketPackageName}</td>
                    <td className="p-3 font-display text-xs text-gold-400">${Number(b.ticketPackagePrice).toLocaleString()}</td>
                    <td className="p-3">
                      <span className={`font-display text-xs tracking-widests uppercase px-2 py-0.5 ${
                        b.paymentStatus === "cleared" ? "text-green-400 bg-green-400/10" :
                        b.paymentStatus === "rejected" ? "text-red-400 bg-red-400/10" :
                        "text-yellow-400 bg-yellow-400/10"
                      }`}>
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => setSelected(b)}
                        className="px-3 py-1.5 border border-gold-500/30 text-gold-400 font-display text-xs tracking-widests uppercase hover:border-gold-500/60 transition-colors"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 border border-gold-500/20">
            <p className="font-serif text-onyx-400 italic">
              {search || filter !== "all" ? "No bookings match your filters." : "No bookings yet."}
            </p>
          </div>
        )}
      </div>

      {selected && (
        <BookingDetailModal booking={selected} onClose={() => setSelected(null)} />
      )}
    </AdminLayout>
  );
}
