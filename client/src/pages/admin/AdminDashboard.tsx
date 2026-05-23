import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";

function StatCard({ label, value, sub, href }: { label: string; value: string | number; sub?: string; href?: string }) {
  const inner = (
    <div className="relative p-6 bg-onyx-900 border border-gold-500/20 hover:border-gold-500/50 transition-colors group">
      <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-gold-500/40" />
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-gold-500/40" />
      <p className="font-display text-xs tracking-[0.2em] uppercase text-onyx-500 mb-2">{label}</p>
      <p className="font-display text-3xl text-gold-400 mb-1">{value}</p>
      {sub && <p className="font-serif text-xs text-onyx-500 italic">{sub}</p>}
    </div>
  );

  return href ? <Link href={href}><div className="cursor-pointer">{inner}</div></Link> : inner;
}

export default function AdminDashboard() {
  const { data: bookings } = trpc.bookings.listAll.useQuery();
  const { data: applications } = trpc.sponsorships.listApplications.useQuery();
  const { data: tickets } = trpc.tickets.listAllPackages.useQuery();
  const { data: settings } = trpc.event.getSettings.useQuery();

  const totalBookings = bookings?.length ?? 0;
  const clearedBookings = bookings?.filter((b) => b.paymentStatus === "cleared").length ?? 0;
  const pendingBookings = bookings?.filter((b) => b.paymentStatus === "pending").length ?? 0;
  const pendingApplications = applications?.filter((a) => a.status === "pending").length ?? 0;
  const totalRevenue = bookings
    ?.filter((b) => b.paymentStatus === "cleared")
    .reduce((sum, b) => sum + Number(b.ticketPackagePrice), 0) ?? 0;

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-8">
        {/* Welcome */}
        <div className="relative p-8 bg-onyx-900 border border-gold-500/20 overflow-hidden">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-gold-500/40" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-gold-500/40" />
          <div className="absolute inset-0 bg-deco-pattern opacity-30" />
          <div className="relative">
            <p className="font-display text-xs tracking-[0.4em] uppercase text-gold-500/60 mb-2">Welcome Back</p>
            <h2 className="font-display text-2xl text-foreground tracking-widest uppercase mb-2">
              {settings?.eventName ?? "Your Event"}
            </h2>
            {settings?.eventDate && (
              <p className="font-serif text-onyx-400 italic">
                {new Date(settings.eventDate).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
                {settings.venue && ` · ${settings.venue}`}
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Bookings" value={totalBookings} href="/admin/bookings" />
          <StatCard label="Cleared" value={clearedBookings} sub="payments confirmed" href="/admin/bookings" />
          <StatCard label="Pending" value={pendingBookings} sub="awaiting payment" href="/admin/bookings" />
          <StatCard label="Revenue" value={`$${totalRevenue.toLocaleString()}`} sub="from cleared bookings" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Sponsor Apps" value={applications?.length ?? 0} href="/admin/applications" />
          <StatCard label="Pending Apps" value={pendingApplications} sub="awaiting review" href="/admin/applications" />
          <StatCard label="Ticket Packages" value={tickets?.length ?? 0} href="/admin/tickets" />
          <StatCard label="Active Packages" value={tickets?.filter((t) => t.isActive).length ?? 0} />
        </div>

        {/* Quick actions */}
        <div>
          <h3 className="font-display text-xs tracking-[0.3em] uppercase text-gold-500/60 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { href: "/admin/event", label: "Edit Event" },
              { href: "/admin/tickets", label: "Manage Tickets" },
              { href: "/admin/bookings", label: "View Bookings" },
              { href: "/admin/gallery", label: "Upload Images" },
            ].map((action) => (
              <Link key={action.href} href={action.href}>
                <div className="btn-press p-4 border border-gold-500/20 text-center hover:border-gold-500/50 hover:bg-gold-500/5 transition-all cursor-pointer">
                  <span className="font-display text-xs tracking-[0.15em] uppercase text-gold-400">{action.label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent bookings */}
        {bookings && bookings.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xs tracking-[0.3em] uppercase text-gold-500/60">Recent Bookings</h3>
              <Link href="/admin/bookings">
                <span className="font-display text-xs tracking-widest uppercase text-gold-500/50 hover:text-gold-400 transition-colors cursor-pointer">
                  View All →
                </span>
              </Link>
            </div>
            <div className="border border-gold-500/20 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gold-500/20 bg-onyx-900/50">
                    <th className="text-left p-3 font-display text-xs tracking-widest uppercase text-onyx-500">Code</th>
                    <th className="text-left p-3 font-display text-xs tracking-widest uppercase text-onyx-500 hidden sm:table-cell">Name</th>
                    <th className="text-left p-3 font-display text-xs tracking-widest uppercase text-onyx-500 hidden md:table-cell">Package</th>
                    <th className="text-left p-3 font-display text-xs tracking-widest uppercase text-onyx-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.slice(0, 5).map((b) => (
                    <tr key={b.id} className="border-b border-gold-500/10 hover:bg-gold-500/5 transition-colors">
                      <td className="p-3 font-display text-xs text-gold-400 tracking-widest">{b.bookingCode}</td>
                      <td className="p-3 font-serif text-sm text-foreground hidden sm:table-cell">{b.firstName} {b.lastName}</td>
                      <td className="p-3 font-serif text-sm text-onyx-300 hidden md:table-cell">{b.ticketPackageName}</td>
                      <td className="p-3">
                        <span className={`font-display text-xs tracking-widest uppercase px-2 py-0.5 ${
                          b.paymentStatus === "cleared" ? "text-green-400 bg-green-400/10" :
                          b.paymentStatus === "rejected" ? "text-red-400 bg-red-400/10" :
                          "text-yellow-400 bg-yellow-400/10"
                        }`}>
                          {b.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
