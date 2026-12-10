ALTER TABLE "users" ADD COLUMN "open_phases" text[] DEFAULT ARRAY['analyse']::text[] NOT NULL;--> statement-breakpoint
-- Bestaande accounts houden toegang tot de hele route; nieuwe deelnemers beginnen met de analyse.
UPDATE "users" SET "open_phases" = ARRAY['analyse','verdieping','plan']::text[];
