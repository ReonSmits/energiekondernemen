CREATE TABLE "coach_advice" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"author_id" uuid,
	"body" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "feedback_requests" ADD COLUMN "open_answers" text;--> statement-breakpoint
ALTER TABLE "coach_advice" ADD CONSTRAINT "coach_advice_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coach_advice" ADD CONSTRAINT "coach_advice_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;