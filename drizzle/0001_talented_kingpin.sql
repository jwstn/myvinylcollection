CREATE TABLE "comment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"text" text NOT NULL,
	"vinyl_id" text NOT NULL,
	"user_id" text NOT NULL,
	CONSTRAINT "comment_id_unique" UNIQUE("id")
);
--> statement-breakpoint
ALTER TABLE "comment" ADD CONSTRAINT "comment_vinyl_id_vinyl_id_fk" FOREIGN KEY ("vinyl_id") REFERENCES "public"."vinyl"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comment" ADD CONSTRAINT "comment_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;