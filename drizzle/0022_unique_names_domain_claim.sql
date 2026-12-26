ALTER TABLE "sites" ADD COLUMN "name_key" text;--> statement-breakpoint
ALTER TABLE "sites" ADD COLUMN "domain_added_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "sites" ADD COLUMN "domain_verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "sites" ADD CONSTRAINT "sites_name_key_unique" UNIQUE("name_key");--> statement-breakpoint
UPDATE "sites" SET "domain_added_at" = now() WHERE "custom_domain" IS NOT NULL;