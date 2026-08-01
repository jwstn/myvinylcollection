CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE INDEX "genre_title_trgm_idx" ON "genre" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "user_name_trgm_idx" ON "user" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "vinyl_name_trgm_idx" ON "vinyl" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "vinyl_artist_trgm_idx" ON "vinyl" USING gin ("artist" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "vinyl_label_trgm_idx" ON "vinyl" USING gin ("label" gin_trgm_ops);