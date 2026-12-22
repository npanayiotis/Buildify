ALTER TABLE "partner_payouts" ADD COLUMN "stripe_transfer_id" text;--> statement-breakpoint
ALTER TABLE "partners" ADD COLUMN "stripe_account_id" text;--> statement-breakpoint
ALTER TABLE "partners" ADD COLUMN "stripe_ready" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "partner_payouts" ADD CONSTRAINT "partner_payouts_stripe_transfer_id_unique" UNIQUE("stripe_transfer_id");--> statement-breakpoint
ALTER TABLE "partners" ADD CONSTRAINT "partners_stripe_account_id_unique" UNIQUE("stripe_account_id");