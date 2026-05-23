import { trpc } from "@/lib/trpc";
import { useParams, Link } from "wouter";
import { toast } from "sonner";

export default function BookingConfirmation() {
  const { code } = useParams<{ code: string }>();
  const { data: booking, isLoading, error } = trpc.bookings.getByCode.useQuery({ code: code ?? "" });

  const markDownloaded = trpc.bookings.markDownloaded.useMutation({
    onSuccess: () => {
      toast.success("Ticket downloaded successfully!");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const handleDownload = () => {
    if (!booking) return;
    if (booking.paymentStatus !== "cleared") {
      toast.error("Your payment has not been cleared yet. Please contact the organizer.");
      return;
    }

    // Generate a printable ticket
    const ticketContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Ticket — ${booking.bookingCode}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;1,400&display=swap" rel="stylesheet">
        <style>
          body { margin: 0; padding: 40px; background: #0a0a0a; color: #f5f0e8; font-family: 'Cormorant Garamond', serif; }
          .ticket { max-width: 600px; margin: 0 auto; border: 2px solid #D4AF37; padding: 48px; position: relative; }
          .ticket::before { content: ''; position: absolute; top: 8px; left: 8px; right: 8px; bottom: 8px; border: 1px solid rgba(212,175,55,0.3); pointer-events: none; }
          .corner { position: absolute; width: 20px; height: 20px; }
          .corner-tl { top: 0; left: 0; border-top: 2px solid #D4AF37; border-left: 2px solid #D4AF37; }
          .corner-tr { top: 0; right: 0; border-top: 2px solid #D4AF37; border-right: 2px solid #D4AF37; }
          .corner-bl { bottom: 0; left: 0; border-bottom: 2px solid #D4AF37; border-left: 2px solid #D4AF37; }
          .corner-br { bottom: 0; right: 0; border-bottom: 2px solid #D4AF37; border-right: 2px solid #D4AF37; }
          h1 { font-family: 'Cinzel', serif; color: #D4AF37; text-align: center; letter-spacing: 0.2em; text-transform: uppercase; font-size: 28px; margin: 0 0 8px; }
          .subtitle { text-align: center; color: rgba(212,175,55,0.7); font-style: italic; font-size: 18px; margin-bottom: 32px; }
          .divider { border: none; border-top: 1px solid rgba(212,175,55,0.3); margin: 24px 0; }
          .code { font-family: 'Cinzel', serif; font-size: 36px; color: #D4AF37; text-align: center; letter-spacing: 0.3em; margin: 24px 0; }
          .field { display: flex; justify-content: space-between; margin: 12px 0; }
          .label { font-family: 'Cinzel', serif; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(212,175,55,0.6); }
          .value { color: #f5f0e8; font-size: 16px; }
          .status { display: inline-block; padding: 4px 16px; background: rgba(212,175,55,0.15); border: 1px solid #D4AF37; color: #D4AF37; font-family: 'Cinzel', serif; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; }
          .footer { text-align: center; margin-top: 32px; color: rgba(212,175,55,0.4); font-size: 12px; font-style: italic; }
        </style>
      </head>
      <body>
        <div class="ticket">
          <div class="corner corner-tl"></div>
          <div class="corner corner-tr"></div>
          <div class="corner corner-bl"></div>
          <div class="corner corner-br"></div>
          <h1>${booking.ticketPackageName}</h1>
          <p class="subtitle">Event Ticket</p>
          <hr class="divider">
          <div class="code">${booking.bookingCode}</div>
          <hr class="divider">
          <div class="field"><span class="label">Name</span><span class="value">${booking.firstName} ${booking.lastName}</span></div>
          <div class="field"><span class="label">Email</span><span class="value">${booking.email}</span></div>
          <div class="field"><span class="label">Package</span><span class="value">${booking.ticketPackageName}</span></div>
          <div class="field"><span class="label">Amount</span><span class="value">$${Number(booking.ticketPackagePrice).toLocaleString()}</span></div>
          <div class="field"><span class="label">Status</span><span class="value"><span class="status">Payment Cleared</span></span></div>
          <hr class="divider">
          <p class="footer">Please present this ticket at the event entrance. This ticket is non-transferable.</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([ticketContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ticket-${booking.bookingCode}.html`;
    a.click();
    URL.revokeObjectURL(url);

    markDownloaded.mutate({ code: booking.bookingCode });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-2 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-display text-gold-500 tracking-widest text-xs uppercase">Loading</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-gold-500/40 text-6xl mb-6">◆</div>
          <h1 className="font-display text-2xl text-foreground tracking-widest uppercase mb-4">
            Booking Not Found
          </h1>
          <p className="font-serif text-onyx-400 italic mb-8">
            We couldn't find a booking with that code. Please check and try again.
          </p>
          <Link href="/booking-lookup">
            <span className="btn-press px-8 py-3 border border-gold-500/50 text-gold-400 font-display text-xs tracking-[0.2em] uppercase hover:border-gold-400 transition-colors cursor-pointer">
              Try Again
            </span>
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = {
    pending: { label: "Awaiting Payment", color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30" },
    cleared: { label: "Payment Cleared", color: "text-green-400", bg: "bg-green-400/10 border-green-400/30" },
    rejected: { label: "Payment Rejected", color: "text-red-400", bg: "bg-red-400/10 border-red-400/30" },
  };

  const status = statusConfig[booking.paymentStatus];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 py-16">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/">
            <span className="font-display text-xs tracking-[0.3em] uppercase text-gold-500/60 hover:text-gold-400 transition-colors cursor-pointer">
              ← Back to Event
            </span>
          </Link>
        </div>

        {/* Ticket Card */}
        <div className="relative bg-onyx-900 border border-gold-500/30 p-8 md:p-12">
          {/* Corner ornaments */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-gold-500/60" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-gold-500/60" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-gold-500/60" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-gold-500/60" />

          {/* Booking code */}
          <div className="text-center mb-8">
            <p className="font-display text-xs tracking-[0.4em] uppercase text-gold-500/60 mb-3">
              Booking Reference
            </p>
            <div className="font-display text-4xl text-gold-400 tracking-[0.3em] mb-4">
              {booking.bookingCode}
            </div>
            <span className={`inline-block px-4 py-1.5 border font-display text-xs tracking-[0.2em] uppercase ${status.bg} ${status.color}`}>
              {status.label}
            </span>
          </div>

          <div className="border-t border-gold-500/20 pt-6 space-y-4">
            <div className="flex justify-between">
              <span className="font-display text-xs tracking-widest uppercase text-onyx-500">Name</span>
              <span className="font-serif text-foreground">{booking.firstName} {booking.lastName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-display text-xs tracking-widest uppercase text-onyx-500">Email</span>
              <span className="font-serif text-foreground text-sm">{booking.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-display text-xs tracking-widest uppercase text-onyx-500">Package</span>
              <span className="font-serif text-foreground">{booking.ticketPackageName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-display text-xs tracking-widest uppercase text-onyx-500">Amount</span>
              <span className="font-serif text-gold-400 font-semibold">${Number(booking.ticketPackagePrice).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-display text-xs tracking-widest uppercase text-onyx-500">Booked On</span>
              <span className="font-serif text-foreground text-sm">
                {new Date(booking.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </span>
            </div>
          </div>

          {/* Download button */}
          <div className="mt-8 pt-6 border-t border-gold-500/20">
            {booking.paymentStatus === "cleared" ? (
              <button
                onClick={handleDownload}
                className="btn-press w-full py-4 bg-gold-500 text-onyx-950 font-display text-xs tracking-[0.2em] uppercase hover:bg-gold-400 transition-colors"
              >
                {booking.ticketDownloaded ? "Download Ticket Again" : "Download Ticket"}
              </button>
            ) : booking.paymentStatus === "pending" ? (
              <div className="text-center">
                <p className="font-serif text-onyx-400 italic text-sm mb-3">
                  Your ticket will be available for download once your payment has been confirmed by our team.
                </p>
                <div className="flex items-center justify-center gap-2 text-yellow-400/60">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span className="font-display text-xs tracking-widest uppercase">Download Locked</span>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <p className="font-serif text-red-400 italic text-sm">
                  Your payment was not approved. Please contact the organizer.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Payment notes */}
        {booking.paymentNotes && (
          <div className="mt-4 p-4 border border-gold-500/20 bg-onyx-900/50">
            <p className="font-display text-xs tracking-widest uppercase text-onyx-500 mb-1">Note from Organizer</p>
            <p className="font-serif text-onyx-300 italic text-sm">{booking.paymentNotes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
