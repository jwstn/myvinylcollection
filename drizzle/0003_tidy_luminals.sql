CREATE TABLE "user_vinyl" (
	"user_id" text NOT NULL,
	"vinyl_id" text NOT NULL,
	"status" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_vinyl_user_id_vinyl_id_pk" PRIMARY KEY("user_id","vinyl_id")
);
--> statement-breakpoint
ALTER TABLE "comment" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "comment" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "comment" ADD COLUMN "deleted_at" timestamp;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" text DEFAULT 'user' NOT NULL;--> statement-breakpoint
ALTER TABLE "user_vinyl" ADD CONSTRAINT "user_vinyl_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_vinyl" ADD CONSTRAINT "user_vinyl_vinyl_id_vinyl_id_fk" FOREIGN KEY ("vinyl_id") REFERENCES "public"."vinyl"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vinyl" ADD CONSTRAINT "vinyl_artist_title_unique" UNIQUE("artist","title");