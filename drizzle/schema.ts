import {
  boolean,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  json,
} from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Event Settings ───────────────────────────────────────────────────────────
export const eventSettings = mysqlTable("event_settings", {
  id: int("id").autoincrement().primaryKey(),
  eventName: varchar("eventName", { length: 255 }).notNull().default("My Event"),
  eventDate: timestamp("eventDate"),
  venue: text("venue"),
  theme: text("theme"),
  aboutText: text("aboutText"),
  logoUrl: text("logoUrl"),
  logoKey: varchar("logoKey", { length: 512 }),
  primaryColor: varchar("primaryColor", { length: 32 }).default("#D4AF37"),
  accentColor: varchar("accentColor", { length: 32 }).default("#000000"),
  // Section toggles
  showHero: boolean("showHero").default(true).notNull(),
  showAbout: boolean("showAbout").default(true).notNull(),
  showTickets: boolean("showTickets").default(true).notNull(),
  showSponsorship: boolean("showSponsorship").default(true).notNull(),
  showGallery: boolean("showGallery").default(true).notNull(),
  showContact: boolean("showContact").default(true).notNull(),
  // WhatsApp
  whatsappEnabled: boolean("whatsappEnabled").default(true).notNull(),
  whatsappNumber: varchar("whatsappNumber", { length: 32 }),
  whatsappMessage: text("whatsappMessage"),
  // Countdown
  showCountdown: boolean("showCountdown").default(true).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EventSettings = typeof eventSettings.$inferSelect;
export type InsertEventSettings = typeof eventSettings.$inferInsert;

// ─── Ticket Packages ──────────────────────────────────────────────────────────
export const ticketPackages = mysqlTable("ticket_packages", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  benefits: json("benefits").$type<string[]>().default([]),
  quantity: int("quantity"),
  sold: int("sold").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TicketPackage = typeof ticketPackages.$inferSelect;
export type InsertTicketPackage = typeof ticketPackages.$inferInsert;

// ─── Bookings ─────────────────────────────────────────────────────────────────
export const bookings = mysqlTable("bookings", {
  id: int("id").autoincrement().primaryKey(),
  bookingCode: varchar("bookingCode", { length: 16 }).notNull().unique(),
  ticketPackageId: int("ticketPackageId").notNull(),
  ticketPackageName: varchar("ticketPackageName", { length: 255 }).notNull(),
  ticketPackagePrice: decimal("ticketPackagePrice", { precision: 10, scale: 2 }).notNull(),
  // Attendee details
  firstName: varchar("firstName", { length: 128 }).notNull(),
  lastName: varchar("lastName", { length: 128 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 32 }),
  // Payment & status
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "cleared", "rejected"]).default("pending").notNull(),
  paymentClearedAt: timestamp("paymentClearedAt"),
  paymentNotes: text("paymentNotes"),
  // Ticket download
  ticketDownloaded: boolean("ticketDownloaded").default(false).notNull(),
  ticketDownloadedAt: timestamp("ticketDownloadedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = typeof bookings.$inferInsert;

// ─── Sponsorship Packages ─────────────────────────────────────────────────────
export const sponsorshipPackages = mysqlTable("sponsorship_packages", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  benefits: json("benefits").$type<string[]>().default([]),
  isActive: boolean("isActive").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SponsorshipPackage = typeof sponsorshipPackages.$inferSelect;
export type InsertSponsorshipPackage = typeof sponsorshipPackages.$inferInsert;

// ─── Sponsorship Applications ─────────────────────────────────────────────────
export const sponsorshipApplications = mysqlTable("sponsorship_applications", {
  id: int("id").autoincrement().primaryKey(),
  packageId: int("packageId"),
  packageName: varchar("packageName", { length: 255 }),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  contactName: varchar("contactName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 32 }),
  message: text("message"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SponsorshipApplication = typeof sponsorshipApplications.$inferSelect;
export type InsertSponsorshipApplication = typeof sponsorshipApplications.$inferInsert;

// ─── Gallery Images ───────────────────────────────────────────────────────────
export const galleryImages = mysqlTable("gallery_images", {
  id: int("id").autoincrement().primaryKey(),
  url: text("url").notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  caption: varchar("caption", { length: 255 }),
  sortOrder: int("sortOrder").default(0).notNull(),
  isVisible: boolean("isVisible").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GalleryImage = typeof galleryImages.$inferSelect;
export type InsertGalleryImage = typeof galleryImages.$inferInsert;

// ─── Contact Items ────────────────────────────────────────────────────────────
export const contactItems = mysqlTable("contact_items", {
  id: int("id").autoincrement().primaryKey(),
  icon: varchar("icon", { length: 64 }).notNull().default("link"),
  label: varchar("label", { length: 128 }).notNull(),
  value: text("value").notNull(),
  url: text("url"),
  type: mysqlEnum("type", ["phone", "email", "location", "social", "website", "other"]).default("other").notNull(),
  isVisible: boolean("isVisible").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ContactItem = typeof contactItems.$inferSelect;
export type InsertContactItem = typeof contactItems.$inferInsert;
