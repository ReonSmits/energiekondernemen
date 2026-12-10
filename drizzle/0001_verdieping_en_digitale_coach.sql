ALTER TYPE "public"."module" ADD VALUE 'levenswiel';--> statement-breakpoint
ALTER TYPE "public"."module" ADD VALUE 'ikigai';--> statement-breakpoint
ALTER TYPE "public"."module" ADD VALUE 'drieluik';--> statement-breakpoint
ALTER TYPE "public"."module" ADD VALUE 'doelen';--> statement-breakpoint
ALTER TYPE "public"."module" ADD VALUE 'verhaal';--> statement-breakpoint
CREATE TABLE "coach_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"seq" integer NOT NULL,
	"role" text NOT NULL,
	"kind" text DEFAULT 'chat' NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "ai_consent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "coach_messages" ADD CONSTRAINT "coach_messages_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "coach_messages_user_seq_idx" ON "coach_messages" USING btree ("user_id","seq");