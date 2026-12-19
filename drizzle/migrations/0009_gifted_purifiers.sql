CREATE TABLE `campaign_photos` (
	`id` text PRIMARY KEY NOT NULL,
	`campaign_id` text NOT NULL,
	`image_data` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`campaign_id`) REFERENCES `campaigns`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `campaign_photos_campaign_id_idx` ON `campaign_photos` (`campaign_id`);