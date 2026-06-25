PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_genre` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_genre`("id", "title") SELECT "id", "title" FROM `genre`;--> statement-breakpoint
DROP TABLE `genre`;--> statement-breakpoint
ALTER TABLE `__new_genre` RENAME TO `genre`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `genre_title_unique` ON `genre` (`title`);