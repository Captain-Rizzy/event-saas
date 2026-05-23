import { and, asc, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  bookings,
  contactItems,
  eventSettings,
  galleryImages,
  sponsorshipApplications,
  sponsorshipPackages,
  ticketPackages,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;

  for (const field of textFields) {
    const value = user[field];
    if (value !== undefined) {
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    }
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

// ─── Event Settings ───────────────────────────────────────────────────────────
export async function getEventSettings() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(eventSettings).limit(1);
  if (result.length === 0) {
    // Seed default settings
    await db.insert(eventSettings).values({
      eventName: "Grand Gala 2025",
      venue: "The Royal Ballroom, City Centre",
      theme: "An Evening of Elegance",
      aboutText:
        "Join us for an unforgettable evening of sophistication, networking, and celebration. This premier event brings together industry leaders, innovators, and visionaries for a night of grandeur.",
      primaryColor: "#D4AF37",
      accentColor: "#000000",
      whatsappMessage: "Hello, I would like to inquire about the Grand Gala 2025.",
    });
    const seeded = await db.select().from(eventSettings).limit(1);
    return seeded[0] ?? null;
  }
  return result[0];
}

export async function updateEventSettings(data: Partial<typeof eventSettings.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(eventSettings).limit(1);
  if (existing.length === 0) {
    await db.insert(eventSettings).values(data as typeof eventSettings.$inferInsert);
  } else {
    await db.update(eventSettings).set(data).where(eq(eventSettings.id, existing[0].id));
  }
}

// ─── Ticket Packages ──────────────────────────────────────────────────────────
export async function getTicketPackages(activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  const query = db.select().from(ticketPackages);
  if (activeOnly) {
    return query.where(eq(ticketPackages.isActive, true)).orderBy(asc(ticketPackages.sortOrder));
  }
  return query.orderBy(asc(ticketPackages.sortOrder));
}

export async function getTicketPackageById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(ticketPackages).where(eq(ticketPackages.id, id)).limit(1);
  return result[0] ?? null;
}

export async function createTicketPackage(data: typeof ticketPackages.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(ticketPackages).values(data);
}

export async function updateTicketPackage(id: number, data: Partial<typeof ticketPackages.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(ticketPackages).set(data).where(eq(ticketPackages.id, id));
}

export async function deleteTicketPackage(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(ticketPackages).where(eq(ticketPackages.id, id));
}

// ─── Bookings ─────────────────────────────────────────────────────────────────
export async function createBooking(data: typeof bookings.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(bookings).values(data);
}

export async function getBookingByCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(bookings).where(eq(bookings.bookingCode, code)).limit(1);
  return result[0] ?? null;
}

export async function getAllBookings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bookings).orderBy(desc(bookings.createdAt));
}

export async function updateBookingPaymentStatus(
  id: number,
  status: "pending" | "cleared" | "rejected",
  notes?: string,
) {
  const db = await getDb();
  if (!db) return;
  const updateData: Partial<typeof bookings.$inferInsert> = {
    paymentStatus: status,
    paymentNotes: notes,
  };
  if (status === "cleared") {
    updateData.paymentClearedAt = new Date();
  }
  await db.update(bookings).set(updateData).where(eq(bookings.id, id));
}

export async function markTicketDownloaded(id: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(bookings)
    .set({ ticketDownloaded: true, ticketDownloadedAt: new Date() })
    .where(eq(bookings.id, id));
}

export async function incrementTicketSold(packageId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(ticketPackages)
    .set({ sold: sql`sold + 1` })
    .where(eq(ticketPackages.id, packageId));
}

// ─── Sponsorship Packages ─────────────────────────────────────────────────────
export async function getSponsorshipPackages(activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  const query = db.select().from(sponsorshipPackages);
  if (activeOnly) {
    return query.where(eq(sponsorshipPackages.isActive, true)).orderBy(asc(sponsorshipPackages.sortOrder));
  }
  return query.orderBy(asc(sponsorshipPackages.sortOrder));
}

export async function createSponsorshipPackage(data: typeof sponsorshipPackages.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(sponsorshipPackages).values(data);
}

export async function updateSponsorshipPackage(id: number, data: Partial<typeof sponsorshipPackages.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(sponsorshipPackages).set(data).where(eq(sponsorshipPackages.id, id));
}

export async function deleteSponsorshipPackage(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(sponsorshipPackages).where(eq(sponsorshipPackages.id, id));
}

// ─── Sponsorship Applications ─────────────────────────────────────────────────
export async function createSponsorshipApplication(data: typeof sponsorshipApplications.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(sponsorshipApplications).values(data);
}

export async function getAllSponsorshipApplications() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sponsorshipApplications).orderBy(desc(sponsorshipApplications.createdAt));
}

export async function updateSponsorshipApplicationStatus(
  id: number,
  status: "pending" | "approved" | "rejected",
  adminNotes?: string,
) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(sponsorshipApplications)
    .set({ status, adminNotes })
    .where(eq(sponsorshipApplications.id, id));
}

// ─── Gallery Images ───────────────────────────────────────────────────────────
export async function getGalleryImages(visibleOnly = false) {
  const db = await getDb();
  if (!db) return [];
  const query = db.select().from(galleryImages);
  if (visibleOnly) {
    return query.where(eq(galleryImages.isVisible, true)).orderBy(asc(galleryImages.sortOrder));
  }
  return query.orderBy(asc(galleryImages.sortOrder));
}

export async function addGalleryImage(data: typeof galleryImages.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(galleryImages).values(data);
}

export async function updateGalleryImage(id: number, data: Partial<typeof galleryImages.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(galleryImages).set(data).where(eq(galleryImages.id, id));
}

export async function deleteGalleryImage(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(galleryImages).where(eq(galleryImages.id, id));
}

// ─── Contact Items ────────────────────────────────────────────────────────────
export async function getContactItems(visibleOnly = false) {
  const db = await getDb();
  if (!db) return [];
  const query = db.select().from(contactItems);
  if (visibleOnly) {
    return query.where(eq(contactItems.isVisible, true)).orderBy(asc(contactItems.sortOrder));
  }
  return query.orderBy(asc(contactItems.sortOrder));
}

export async function createContactItem(data: typeof contactItems.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(contactItems).values(data);
}

export async function updateContactItem(id: number, data: Partial<typeof contactItems.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(contactItems).set(data).where(eq(contactItems.id, id));
}

export async function deleteContactItem(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(contactItems).where(eq(contactItems.id, id));
}

export async function seedDefaultContacts() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(contactItems).limit(1);
  if (existing.length > 0) return;

  await db.insert(contactItems).values([
    {
      icon: "phone",
      label: "Phone",
      value: "+1 (555) 000-0000",
      url: "tel:+15550000000",
      type: "phone",
      isVisible: true,
      sortOrder: 0,
    },
    {
      icon: "mail",
      label: "Email",
      value: "info@event.com",
      url: "mailto:info@event.com",
      type: "email",
      isVisible: true,
      sortOrder: 1,
    },
    {
      icon: "map-pin",
      label: "Location",
      value: "The Royal Ballroom, City Centre",
      url: "https://maps.google.com",
      type: "location",
      isVisible: true,
      sortOrder: 2,
    },
    {
      icon: "instagram",
      label: "Instagram",
      value: "@eventofficial",
      url: "https://instagram.com",
      type: "social",
      isVisible: true,
      sortOrder: 3,
    },
    {
      icon: "twitter",
      label: "Twitter / X",
      value: "@eventofficial",
      url: "https://twitter.com",
      type: "social",
      isVisible: true,
      sortOrder: 4,
    },
  ]);
}
