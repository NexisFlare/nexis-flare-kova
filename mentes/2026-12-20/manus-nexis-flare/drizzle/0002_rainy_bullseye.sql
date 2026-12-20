CREATE TABLE `evidence_files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`originalName` varchar(255) NOT NULL,
	`mimeType` varchar(127) NOT NULL,
	`sizeBytes` int NOT NULL,
	`storageKey` varchar(512) NOT NULL,
	`storageUrl` varchar(1024) NOT NULL,
	`sha256` varchar(64) NOT NULL,
	`visibility` enum('private','shared') NOT NULL DEFAULT 'private',
	`shareToken` varchar(96),
	`revoked` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `evidence_files_id` PRIMARY KEY(`id`),
	CONSTRAINT `evidence_files_shareToken_unique` UNIQUE(`shareToken`)
);
