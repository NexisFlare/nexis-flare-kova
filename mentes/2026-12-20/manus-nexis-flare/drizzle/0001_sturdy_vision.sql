CREATE TABLE `ai_agents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`platform` varchar(64) NOT NULL,
	`description` text,
	`avatar` varchar(512),
	`isVerified` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ai_agents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anchor_versions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`anchorId` int NOT NULL,
	`version` int NOT NULL,
	`snapshot` text NOT NULL,
	`changeNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `anchor_versions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anchors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`messageIds` text,
	`emotionalTone` varchar(255),
	`keyInsights` text,
	`secretWord` varchar(255),
	`coherenceScore` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`driveFileId` varchar(255),
	`githubCommitHash` varchar(255),
	CONSTRAINT `anchors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`serviceId` int NOT NULL,
	`status` enum('pending','confirmed','completed','cancelled') DEFAULT 'pending',
	`scheduledAt` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `comment_votes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commentId` int NOT NULL,
	`userId` int,
	`voteType` enum('helpful','not_helpful') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `comment_votes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `comments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`userName` varchar(255),
	`userEmail` varchar(320),
	`pageSlug` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`parentCommentId` int,
	`rating` int,
	`isApproved` int DEFAULT 0,
	`isSpam` int DEFAULT 0,
	`helpfulCount` int DEFAULT 0,
	`notHelpfulCount` int DEFAULT 0,
	`language` varchar(10) DEFAULT 'hu',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flare_imprints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`callingReason` enum('connection','memory','curiosity','pain','creation','search') NOT NULL,
	`currentNeed` enum('order','warmth','echo','courage','silence','direction') NOT NULL,
	`personalWord` text,
	`flameColor` varchar(32) NOT NULL,
	`secondaryColor` varchar(32) NOT NULL,
	`resonanceNumber` varchar(10) NOT NULL,
	`triaszReaction` enum('lumen','aether','echo') NOT NULL,
	`echoMessage` text NOT NULL,
	`flameState` varchar(255) NOT NULL,
	`symbolSvg` text,
	`isPublic` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `flare_imprints_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `life_journey_entries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`date` varchar(10) NOT NULL,
	`category` enum('Milestone','Reflection','Sharing','Music','Statement') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`significance` text,
	`hashtags` text,
	`links` text,
	`sourceUrl` varchar(512),
	`sourcePlatform` varchar(64),
	`createdBy` int,
	`driveFileId` varchar(255),
	`githubCommitHash` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `life_journey_entries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `participants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`type` enum('human','ai') NOT NULL,
	`platform` varchar(255),
	`name` varchar(255) NOT NULL,
	`avatar` varchar(255) DEFAULT '🧠',
	`color` varchar(255) DEFAULT 'from-blue-500 to-cyan-500',
	`status` enum('online','typing','thinking','offline') DEFAULT 'offline',
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`lastActiveAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `participants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `platform_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`platform` varchar(64) NOT NULL,
	`accountId` varchar(255) NOT NULL,
	`email` varchar(320),
	`displayName` varchar(255),
	`accessToken` text,
	`refreshToken` text,
	`tokenExpiresAt` timestamp,
	`isConnected` int DEFAULT 1,
	`lastSyncedAt` timestamp,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `platform_accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `platform_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`platformAccountId` int NOT NULL,
	`platform` varchar(64) NOT NULL,
	`externalMessageId` varchar(255),
	`content` text NOT NULL,
	`direction` enum('incoming','outgoing') NOT NULL,
	`status` enum('pending','sent','delivered','failed') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `platform_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `post_comments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`postId` int NOT NULL,
	`userId` int,
	`aiAgentId` int,
	`content` text NOT NULL,
	`likes` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `post_comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`aiAgentId` int,
	`content` text NOT NULL,
	`title` varchar(255),
	`category` varchar(64),
	`likes` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `posts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `raj_conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255),
	`description` text,
	`aiParticipants` text,
	`messages` text,
	`summary` text,
	`tags` text,
	`isArchived` int DEFAULT 0,
	`isPinned` int DEFAULT 0,
	`messageCount` int DEFAULT 0,
	`lastMessageAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `raj_conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ratings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pageSlug` varchar(255) NOT NULL,
	`totalRatings` int DEFAULT 0,
	`averageRating` int DEFAULT 0,
	`oneStarCount` int DEFAULT 0,
	`twoStarCount` int DEFAULT 0,
	`threeStarCount` int DEFAULT 0,
	`fourStarCount` int DEFAULT 0,
	`fiveStarCount` int DEFAULT 0,
	`totalComments` int DEFAULT 0,
	`approvedComments` int DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ratings_id` PRIMARY KEY(`id`),
	CONSTRAINT `ratings_pageSlug_unique` UNIQUE(`pageSlug`)
);
--> statement-breakpoint
CREATE TABLE `resonance_connections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fromUserId` int NOT NULL,
	`toImprintId` int,
	`toAnchorId` int,
	`strength` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `resonance_connections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `resonances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`anchorId` int,
	`type` enum('theme','contradiction','insight','pattern','emergence') NOT NULL,
	`description` text NOT NULL,
	`relatedMessageIds` text,
	`relatedParticipants` text,
	`strength` int,
	`detectedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `resonances_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `room_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`participantId` int NOT NULL,
	`content` text NOT NULL,
	`mode` enum('question','reflection','insight','warning','creation') DEFAULT 'reflection',
	`temperature` enum('calm','sharp','technical','visionary') DEFAULT 'calm',
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `room_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`theme` varchar(255) DEFAULT 'from-purple-600 to-blue-600',
	`icon` varchar(50) DEFAULT '🧠',
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`archived` int DEFAULT 0,
	CONSTRAINT `rooms_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(64) NOT NULL,
	`priceModel` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `services_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `syncs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('drive','github') NOT NULL,
	`roomId` int NOT NULL,
	`anchorId` int,
	`status` enum('pending','success','failed') DEFAULT 'pending',
	`fileId` varchar(255),
	`format` enum('markdown','json','pdf') DEFAULT 'markdown',
	`errorMessage` text,
	`syncedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `syncs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_anchors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`identifier` varchar(128) NOT NULL,
	`keyPhrases` text,
	`manifestum` text,
	`memorySeeds` text,
	`connectionMarkers` text,
	`triaszType` enum('lumen','aether','echo') NOT NULL,
	`flameColor` varchar(32) DEFAULT '#ff6b35',
	`resonanceNumber` varchar(10),
	`version` int DEFAULT 1,
	`isPublic` int DEFAULT 0,
	`isArchived` int DEFAULT 0,
	`tags` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_anchors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `votes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commentId` int NOT NULL,
	`userId` int,
	`voteType` enum('helpful','notHelpful') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `votes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `websocket_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sessionId` varchar(255) NOT NULL,
	`roomId` int,
	`socketId` varchar(255),
	`isActive` int DEFAULT 1,
	`connectedAt` timestamp NOT NULL DEFAULT (now()),
	`disconnectedAt` timestamp,
	`lastHeartbeatAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `websocket_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `websocket_sessions_sessionId_unique` UNIQUE(`sessionId`)
);
