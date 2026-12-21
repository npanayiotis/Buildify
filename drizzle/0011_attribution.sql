CREATE TABLE "ad_spend" (
	"id" text PRIMARY KEY NOT NULL,
	"month" text NOT NULL,
	"channel" text NOT NULL,
	"amount" integer NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "signup_channel" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "utm_source" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "utm_medium" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "utm_campaign" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "ref_code" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "referrer" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "landing_path" text;--> statement-breakpoint
CREATE INDEX "ad_spend_month_idx" ON "ad_spend" USING btree ("month");