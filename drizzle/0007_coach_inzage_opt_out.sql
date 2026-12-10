ALTER TABLE "users" ALTER COLUMN "coach_after_traject" SET DEFAULT true;--> statement-breakpoint
-- Opt-out in plaats van opt-in: de coach houdt inzage, behalve bij wie het zelf heeft uitgezet.
UPDATE "users" SET "coach_after_traject" = true
WHERE NOT EXISTS (
  SELECT 1 FROM "audit_log" a
  WHERE a."subject_id" = "users"."id" AND a."action" = 'coach-inzage-na-traject-uit'
    AND a."created_at" = (SELECT max(b."created_at") FROM "audit_log" b WHERE b."subject_id" = "users"."id" AND b."action" LIKE 'coach-inzage-na-traject-%')
);
