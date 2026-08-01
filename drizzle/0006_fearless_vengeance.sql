ALTER TABLE "user_vinyl" ALTER COLUMN "status" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "user_vinyl" ADD COLUMN "favorite" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "user_vinyl" SET "favorite" = true, "status" = NULL WHERE "status" = 'favorite';