PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_vinyl_genre` (
	`vinyl_id` text NOT NULL,
	`genre_id` text NOT NULL,
	PRIMARY KEY(`vinyl_id`, `genre_id`),
	FOREIGN KEY (`vinyl_id`) REFERENCES `vinyl`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`genre_id`) REFERENCES `genre`(`title`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_vinyl_genre`("vinyl_id", "genre_id") SELECT "vinyl_id", "genre_id" FROM `vinyl_genre`;--> statement-breakpoint
DROP TABLE `vinyl_genre`;--> statement-breakpoint
ALTER TABLE `__new_vinyl_genre` RENAME TO `vinyl_genre`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_genre` (
	`title` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_genre`("title", "value") SELECT "title", "value" FROM `genre`;--> statement-breakpoint
DROP TABLE `genre`;--> statement-breakpoint
ALTER TABLE `__new_genre` RENAME TO `genre`;--> statement-breakpoint
CREATE UNIQUE INDEX `genre_value_unique` ON `genre` (`value`);