CREATE TABLE `investigators` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`occupation` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
