ALTER TABLE "feedback_requests" ADD COLUMN "token_enc" text;--> statement-breakpoint
ALTER TABLE "feedback_requests" ADD COLUMN "reminders_sent" integer DEFAULT 0 NOT NULL;