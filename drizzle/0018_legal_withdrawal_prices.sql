ALTER TABLE "orders" ADD COLUMN "withdrawal" jsonb;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "price_log" jsonb DEFAULT '[]'::jsonb NOT NULL;