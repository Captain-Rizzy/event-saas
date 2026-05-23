import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import { storagePut } from "./storage";
import {
  addGalleryImage,
  createBooking,
  createContactItem,
  createSponsorshipApplication,
  createSponsorshipPackage,
  createTicketPackage,
  deleteContactItem,
  deleteGalleryImage,
  deleteSponsorshipPackage,
  deleteTicketPackage,
  getAllBookings,
  getAllSponsorshipApplications,
  getBookingByCode,
  getContactItems,
  getEventSettings,
  getGalleryImages,
  getSponsorshipPackages,
  getTicketPackageById,
  getTicketPackages,
  incrementTicketSold,
  markTicketDownloaded,
  seedDefaultContacts,
  updateBookingPaymentStatus,
  updateContactItem,
  updateEventSettings,
  updateGalleryImage,
  updateSponsorshipApplicationStatus,
  updateSponsorshipPackage,
  updateTicketPackage,
} from "./db";

// ─── Admin guard middleware ───────────────────────────────────────────────────
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// ─── Booking code generator ───────────────────────────────────────────────────
function generateBookingCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "CSA-";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// ─── App Router ───────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Event Settings ─────────────────────────────────────────────────────────
  event: router({
    getSettings: publicProcedure.query(async () => {
      const settings = await getEventSettings();
      await seedDefaultContacts();
      return settings;
    }),

    updateSettings: adminProcedure
      .input(
        z.object({
          eventName: z.string().optional(),
          eventDate: z.string().optional().nullable(),
          venue: z.string().optional().nullable(),
          theme: z.string().optional().nullable(),
          aboutText: z.string().optional().nullable(),
          logoUrl: z.string().optional().nullable(),
          logoKey: z.string().optional().nullable(),
          primaryColor: z.string().optional(),
          accentColor: z.string().optional(),
          showHero: z.boolean().optional(),
          showAbout: z.boolean().optional(),
          showTickets: z.boolean().optional(),
          showSponsorship: z.boolean().optional(),
          showGallery: z.boolean().optional(),
          showContact: z.boolean().optional(),
          whatsappEnabled: z.boolean().optional(),
          whatsappNumber: z.string().optional().nullable(),
          whatsappMessage: z.string().optional().nullable(),
          showCountdown: z.boolean().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const data: Record<string, unknown> = { ...input };
        if (input.eventDate) {
          data.eventDate = new Date(input.eventDate);
        } else if (input.eventDate === null) {
          data.eventDate = null;
        }
        await updateEventSettings(data as Parameters<typeof updateEventSettings>[0]);
        return { success: true };
      }),
  }),

  // ─── Ticket Packages ─────────────────────────────────────────────────────────
  tickets: router({
    listPackages: publicProcedure.query(async () => {
      return getTicketPackages(true);
    }),

    listAllPackages: adminProcedure.query(async () => {
      return getTicketPackages(false);
    }),

    createPackage: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          price: z.string(),
          description: z.string().optional(),
          benefits: z.array(z.string()).optional(),
          quantity: z.number().optional().nullable(),
          isActive: z.boolean().optional(),
          sortOrder: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        await createTicketPackage({
          name: input.name,
          price: input.price as unknown as string,
          description: input.description,
          benefits: input.benefits ?? [],
          quantity: input.quantity,
          isActive: input.isActive ?? true,
          sortOrder: input.sortOrder ?? 0,
        });
        return { success: true };
      }),

    updatePackage: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          price: z.string().optional(),
          description: z.string().optional().nullable(),
          benefits: z.array(z.string()).optional(),
          quantity: z.number().optional().nullable(),
          isActive: z.boolean().optional(),
          sortOrder: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateTicketPackage(id, data as Parameters<typeof updateTicketPackage>[1]);
        return { success: true };
      }),

    deletePackage: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteTicketPackage(input.id);
        return { success: true };
      }),
  }),

  // ─── Bookings ─────────────────────────────────────────────────────────────────
  bookings: router({
    create: publicProcedure
      .input(
        z.object({
          ticketPackageId: z.number(),
          firstName: z.string().min(1),
          lastName: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const pkg = await getTicketPackageById(input.ticketPackageId);
        if (!pkg) throw new TRPCError({ code: "NOT_FOUND", message: "Ticket package not found" });
        if (!pkg.isActive) throw new TRPCError({ code: "BAD_REQUEST", message: "This ticket package is no longer available" });
        if (pkg.quantity !== null && pkg.sold >= pkg.quantity) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "This ticket package is sold out" });
        }

        // Generate unique booking code
        let bookingCode = generateBookingCode();
        let attempts = 0;
        while (attempts < 10) {
          const existing = await getBookingByCode(bookingCode);
          if (!existing) break;
          bookingCode = generateBookingCode();
          attempts++;
        }

        await createBooking({
          bookingCode,
          ticketPackageId: input.ticketPackageId,
          ticketPackageName: pkg.name,
          ticketPackagePrice: pkg.price,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          paymentStatus: "pending",
        });

        await incrementTicketSold(input.ticketPackageId);

        // Notify owner
        try {
          await notifyOwner({
            title: "New Ticket Booking",
            content: `New booking ${bookingCode} from ${input.firstName} ${input.lastName} (${input.email}) for ${pkg.name} at $${pkg.price}.`,
          });
        } catch {}

        return { bookingCode, success: true };
      }),

    getByCode: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(async ({ input }) => {
        const booking = await getBookingByCode(input.code.toUpperCase());
        if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
        return booking;
      }),

    listAll: adminProcedure.query(async () => {
      return getAllBookings();
    }),

    updatePaymentStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "cleared", "rejected"]),
          notes: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        await updateBookingPaymentStatus(input.id, input.status, input.notes);
        return { success: true };
      }),

    markDownloaded: publicProcedure
      .input(z.object({ code: z.string() }))
      .mutation(async ({ input }) => {
        const booking = await getBookingByCode(input.code.toUpperCase());
        if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
        if (booking.paymentStatus !== "cleared") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Payment not cleared. Ticket download is locked." });
        }
        await markTicketDownloaded(booking.id);
        return { success: true };
      }),
  }),

  // ─── Sponsorship Packages ─────────────────────────────────────────────────────
  sponsorships: router({
    listPackages: publicProcedure.query(async () => {
      return getSponsorshipPackages(true);
    }),

    listAllPackages: adminProcedure.query(async () => {
      return getSponsorshipPackages(false);
    }),

    createPackage: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          price: z.string(),
          description: z.string().optional(),
          benefits: z.array(z.string()).optional(),
          isActive: z.boolean().optional(),
          sortOrder: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        await createSponsorshipPackage({
          name: input.name,
          price: input.price as unknown as string,
          description: input.description,
          benefits: input.benefits ?? [],
          isActive: input.isActive ?? true,
          sortOrder: input.sortOrder ?? 0,
        });
        return { success: true };
      }),

    updatePackage: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          price: z.string().optional(),
          description: z.string().optional().nullable(),
          benefits: z.array(z.string()).optional(),
          isActive: z.boolean().optional(),
          sortOrder: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateSponsorshipPackage(id, data as Parameters<typeof updateSponsorshipPackage>[1]);
        return { success: true };
      }),

    deletePackage: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteSponsorshipPackage(input.id);
        return { success: true };
      }),

    submitApplication: publicProcedure
      .input(
        z.object({
          packageId: z.number().optional(),
          packageName: z.string().optional(),
          companyName: z.string().min(1),
          contactName: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional(),
          message: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        await createSponsorshipApplication(input);

        try {
          await notifyOwner({
            title: "New Sponsorship Application",
            content: `${input.companyName} (contact: ${input.contactName}, ${input.email}) applied for ${input.packageName ?? "sponsorship"}.`,
          });
        } catch {}

        return { success: true };
      }),

    listApplications: adminProcedure.query(async () => {
      return getAllSponsorshipApplications();
    }),

    updateApplicationStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "approved", "rejected"]),
          notes: z.string().optional(),
          adminNotes: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const notes = input.notes ?? input.adminNotes;
        await updateSponsorshipApplicationStatus(input.id, input.status, notes);
        return { success: true };
      }),
  }),

  // ─── Gallery ──────────────────────────────────────────────────────────────────
  gallery: router({
    listImages: publicProcedure.query(async () => {
      return getGalleryImages(true);
    }),

    listAllImages: adminProcedure.query(async () => {
      return getGalleryImages(false);
    }),

    addImage: adminProcedure
      .input(
        z.object({
          url: z.string(),
          fileKey: z.string(),
          caption: z.string().optional(),
          sortOrder: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        await addGalleryImage({
          url: input.url,
          fileKey: input.fileKey,
          caption: input.caption,
          sortOrder: input.sortOrder ?? 0,
          isVisible: true,
        });
        return { success: true };
      }),

    updateImage: adminProcedure
      .input(
        z.object({
          id: z.number(),
          caption: z.string().optional().nullable(),
          isVisible: z.boolean().optional(),
          sortOrder: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateGalleryImage(id, data);
        return { success: true };
      }),

    updateCaption: adminProcedure
      .input(z.object({ id: z.number(), caption: z.string() }))
      .mutation(async ({ input }) => {
        await updateGalleryImage(input.id, { caption: input.caption });
        return { success: true };
      }),

    toggleVisibility: adminProcedure
      .input(z.object({ id: z.number(), isVisible: z.boolean() }))
      .mutation(async ({ input }) => {
        await updateGalleryImage(input.id, { isVisible: input.isVisible });
        return { success: true };
      }),

    deleteImage: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteGalleryImage(input.id);
        return { success: true };
      }),
  }),

  // ─── Contacts ─────────────────────────────────────────────────────────────────
  contacts: router({
    listContacts: publicProcedure.query(async () => {
      return getContactItems(true);
    }),

    listAllContacts: adminProcedure.query(async () => {
      return getContactItems(false);
    }),

    createContact: adminProcedure
      .input(
        z.object({
          icon: z.string(),
          label: z.string().min(1),
          value: z.string().min(1),
          url: z.string().optional().nullable(),
          type: z.enum(["phone", "email", "location", "social", "website", "other"]),
          isVisible: z.boolean().optional(),
          sortOrder: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        await createContactItem({
          icon: input.icon,
          label: input.label,
          value: input.value,
          url: input.url,
          type: input.type,
          isVisible: input.isVisible ?? true,
          sortOrder: input.sortOrder ?? 0,
        });
        return { success: true };
      }),

    updateContact: adminProcedure
      .input(
        z.object({
          id: z.number(),
          icon: z.string().optional(),
          label: z.string().optional(),
          value: z.string().optional(),
          url: z.string().optional().nullable(),
          type: z.enum(["phone", "email", "location", "social", "website", "other"]).optional(),
          isVisible: z.boolean().optional(),
          sortOrder: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateContactItem(id, data);
        return { success: true };
      }),

    toggleVisibility: adminProcedure
      .input(z.object({ id: z.number(), isVisible: z.boolean() }))
      .mutation(async ({ input }) => {
        await updateContactItem(input.id, { isVisible: input.isVisible });
        return { success: true };
      }),

    deleteContact: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteContactItem(input.id);
        return { success: true };
      }),
  }),

  // ─── File Upload ──────────────────────────────────────────────────────────────
  upload: router({
    uploadFile: adminProcedure
      .input(
        z.object({
          fileName: z.string(),
          fileType: z.string(),
          fileData: z.string(), // base64
          folder: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.fileData, "base64");
        const folder = input.folder ?? "uploads";
        const ext = input.fileName.split(".").pop() ?? "bin";
        const key = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { url } = await storagePut(key, buffer, input.fileType);
        return { url, key };
      }),
  }),
});

export type AppRouter = typeof appRouter;
