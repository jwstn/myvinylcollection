PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_genre` (
	`id` integer PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`is_new` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_genre`("id", "title", "is_new") SELECT "id", "title", "is_new" FROM `genre`;--> statement-breakpoint
DROP TABLE `genre`;--> statement-breakpoint
ALTER TABLE `__new_genre` RENAME TO `genre`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `genre_title_unique` ON `genre` (`title`);