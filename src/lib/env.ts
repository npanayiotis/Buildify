/** Central place for environment configuration. */
export const env = {
  appUrl: (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  databaseUrl: process.env.DATABASE_URL,
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripePriceId: process.env.STRIPE_PRICE_ID,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  vercelToken: process.env.VERCEL_TOKEN,
  vercelTeamId: process.env.VERCEL_TEAM_ID,
  vercelProjectPrefix: process.env.VERCEL_PROJECT_PREFIX ?? "bf-",
  blobToken: process.env.BLOB_READ_WRITE_TOKEN,
  priceLabel: process.env.NEXT_PUBLIC_PRICE_LABEL ?? "€15 / μήνα",
};

export const billingEnabled = () => Boolean(env.stripeSecretKey && env.stripePriceId);
export const vercelEnabled = () => Boolean(env.vercelToken);
