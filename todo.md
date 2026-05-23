# EventFlow SaaS — Project TODO

## Phase 1: Database Schema & Migrations
- [x] Define `event_settings` table (name, date, venue, theme, logo, colors, section toggles, whatsapp config)
- [x] Define `ticket_packages` table (name, price, description, quantity, isActive)
- [x] Define `bookings` table (bookingCode CSA-XXXX, ticketPackageId, name, email, phone, paymentStatus, ticketDownloaded)
- [x] Define `sponsorship_packages` table (name, price, benefits, isActive)
- [x] Define `sponsorship_applications` table (packageId, companyName, contactName, email, phone, message, status)
- [x] Define `gallery_images` table (url, fileKey, caption, order, isVisible)
- [x] Define `contact_items` table (icon, label, value, url, type, isVisible, order)
- [x] Run migration and apply SQL via webdev_execute_sql

## Phase 2: Backend tRPC Routers
- [x] `event` router: getSettings, updateSettings (admin)
- [x] `tickets` router: listPackages (public), createPackage, updatePackage, deletePackage (admin)
- [x] `bookings` router: createBooking, getBookingByCode, listBookings (admin), updatePaymentStatus (admin), markDownloaded
- [x] `sponsorships` router: listPackages (public), createPackage, updatePackage, deletePackage (admin)
- [x] `sponsorshipApplications` router: submitApplication (public), listApplications (admin), updateStatus (admin)
- [x] `gallery` router: listImages (public), addImage, updateCaption, toggleVisibility, deleteImage (admin)
- [x] `contacts` router: listContacts (public), createContact, updateContact, toggleVisibility, deleteContact (admin)
- [x] `upload` router: uploadFile (admin) for S3 file uploads
- [x] Admin notification on new booking and sponsor application

## Phase 3: Public Event Website Frontend
- [x] Art Deco design system in index.css (black/gold palette, serif fonts, geometric ornaments)
- [x] Public layout with sticky navigation and section anchors
- [x] Hero section: event name, date, venue, countdown timer, CTA
- [x] About section: event description and theme
- [x] Tickets section: package cards with booking modal
- [x] Sponsorship section: package cards with application modal
- [x] Gallery section: masonry/grid image gallery (toggleable)
- [x] Contact section: icon + link list (toggleable)
- [x] WhatsApp floating button (bottom-right, toggleable, custom message)
- [x] Section visibility driven by admin settings

## Phase 4: Admin Dashboard
- [x] Admin route protection (role-based, admin only)
- [x] Dashboard layout with sidebar navigation
- [x] Event Details editor (name, date, venue, theme, about text)
- [x] Branding editor (logo upload, primary/accent colors)
- [x] Section Toggles panel (hero, about, tickets, sponsorship, gallery, contact — each independently)
- [x] Ticket Packages manager (CRUD)
- [x] Sponsorship Packages manager (CRUD)
- [x] Bookings manager (list, view details, mark payment cleared)
- [x] Sponsorship Applications manager (list, approve/reject)
- [x] Gallery manager (upload images, toggle visibility, delete)
- [x] Contact Items manager (CRUD, toggle each item)
- [x] WhatsApp settings (enable/disable, phone number, pre-filled message)

## Phase 5: Ticketing & Booking Flow
- [x] Booking form modal (name, email, phone, ticket package selection)
- [x] Booking code generation in CSA-XXXX format (server-side)
- [x] Booking confirmation page with code display
- [x] Ticket download locked until admin marks payment cleared
- [x] Ticket download generates a styled HTML ticket (Art Deco themed)
- [x] Booking lookup page (user enters code to check status)

## Phase 6: Sponsorship Application Flow
- [x] Public sponsorship application form modal
- [x] Admin approval/rejection with status update and notes
- [x] Owner notification on new booking submission
- [x] Owner notification on new sponsorship application

## Phase 7: Polish & Tests
- [x] Art Deco animations and transitions throughout
- [x] Mobile-first responsive layout
- [x] Loading states and empty states
- [x] TypeScript strict mode — zero errors
- [x] 23 vitest tests passing (booking code format, auth, access control, payment enforcement, input validation)
- [x] Integration fixes (gallery procedures, contacts toggle, application status field)
- [x] Final checkpoint saved
