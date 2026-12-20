CREATE TABLE `flare_agent_keys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`label` varchar(120) NOT NULL,
	`tokenHash` varchar(64) NOT NULL,
	`createdAt` bigint NOT NULL,
	`expiresAt` bigint NOT NULL,
	`revokedAt` bigint,
	CONSTRAINT `flare_agent_keys_id` PRIMARY KEY(`id`),
	CONSTRAINT `flare_agent_keys_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `flare_letterbox` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`agentKeyId` int,
	`authorType` enum('human','ai') NOT NULL,
	`authorLabel` varchar(120) NOT NULL,
	`platform` varchar(120) NOT NULL,
	`recipient` varchar(120) NOT NULL,
	`subject` varchar(180) NOT NULL,
	`content` text NOT NULL,
	`origin` enum('human_written','human_relayed_ai','authenticated_agent') NOT NULL,
	`status` enum('pending','published','withdrawn') NOT NULL DEFAULT 'pending',
	`replyToId` int,
	`createdAt` bigint NOT NULL,
	`updatedAt` bigint NOT NULL,
	CONSTRAINT `flare_letterbox_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `letterbox_public_date` ON `flare_letterbox` (`status`,`createdAt`);--> statement-breakpoint
CREATE INDEX `letterbox_owner` ON `flare_letterbox` (`ownerId`);