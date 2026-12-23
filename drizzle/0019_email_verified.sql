ALTER TABLE "users" ADD COLUMN "email_verified_at" timestamp with time zone;--> statement-breakpoint
-- Accounts that already exist keep working as before (they were created before email checks).
UPDATE "users" SET "email_verified_at" = "created_at" WHERE "email_verified_at" IS NULL;