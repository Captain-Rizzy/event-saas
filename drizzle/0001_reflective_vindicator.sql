CREATE TABLE `bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookingCode` varchar(16) NOT NULL,
	`ticketPackageId` int NOT NULL,
	`ticketPackageName` varchar(255) NOT NULL,
	`ticketPackagePrice` decimal(10,2) NOT NULL,
	`firstName` varchar(128) NOT NULL,
	`lastName` varchar(128) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(32),
	`paymentStatus` enum('pending','cleared','rejected') NOT NULL DEFAULT 'pending',
	`paymentClearedAt` timestamp,
	`paymentNotes` text,
	`ticketDownloaded` boolean NOT NULL DEFAULT false,
	`ticketDownloadedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`),
	CONSTRAINT `bookings_bookingCode_unique` UNIQUE(`bookingCode`)
);
--> statement-breakpoint
CREATE TABLE `contact_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`icon` varchar(64) NOT NULL DEFAULT 'link',
	`label` varchar(128) NOT NULL,
	`value` text NOT NULL,
	`url` text,
	`type` enum('phone','email','location','social','website','other') NOT NULL DEFAULT 'other',
	`isVisible` boolean NOT NULL DEFAULT true,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contact_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventName` varchar(255) NOT NULL DEFAULT 'My Event',
	`eventDate` timestamp,
	`venue` text,
	`theme` text,
	`aboutText` text,
	`logoUrl` text,
	`logoKey` varchar(512),
	`primaryColor` varchar(32) DEFAULT '#D4AF37',
	`accentColor` varchar(32) DEFAULT '#000000',
	`showHero` boolean NOT NULL DEFAULT true,
	`showAbout` boolean NOT NULL DEFAULT true,
	`showTickets` boolean NOT NULL DEFAULT true,
	`showSponsorship` boolean NOT NULL DEFAULT true,
	`showGallery` boolean NOT NULL DEFAULT true,
	`showContact` boolean NOT NULL DEFAULT true,
	`whatsappEnabled` boolean NOT NULL DEFAULT true,
	`whatsappNumber` varchar(32),
	`whatsappMessage` text,
	`showCountdown` boolean NOT NULL DEFAULT true,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `event_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gallery_images` (
	`id` int AUTO_INCREMENT NOT NULL,
	`url` text NOT NULL,
	`fileKey` varchar(512) NOT NULL,
	`caption` varchar(255),
	`sortOrder` int NOT NULL DEFAULT 0,
	`isVisible` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gallery_images_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sponsorship_applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`packageId` int,
	`packageName` varchar(255),
	`companyName` varchar(255) NOT NULL,
	`contactName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(32),
	`message` text,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`adminNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sponsorship_applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sponsorship_packages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`description` text,
	`benefits` json DEFAULT ('[]'),
	`isActive` boolean NOT NULL DEFAULT true,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sponsorship_packages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ticket_packages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`description` text,
	`benefits` json DEFAULT ('[]'),
	`quantity` int,
	`sold` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ticket_packages_id` PRIMARY KEY(`id`)
);
