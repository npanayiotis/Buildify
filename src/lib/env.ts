/** Central place for environment configuration. */
export const env = {
  // On Vercel the production address is known automatically, so NEXT_PUBLIC_APP_URL is only needed for a custom domain.
  appUrl: (
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  databaseUrl: process.env.DATABASE_URL,
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripePriceId: process.env.STRIPE_PRICE_ID,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  vercelToken: process.env.VERCEL_TOKEN,
  vercelTeamId: process.env.VERCEL_TEAM_ID,
  vercelProjectPrefix: process.env.VERCEL_PROJECT_PREFIX ?? "mn-",
  blobToken: process.env.BLOB_READ_WRITE_TOKEN,
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  assistantModel: process.env.MONDERNA_AI_MODEL ?? "claude-haiku-5-5",
  supportEmail: process.env.SUPPORT_EMAIL,
  priceLabel: process.env.NEXT_PUBLIC_PRICE_LABEL ?? "€15 / μήνα",
};

export const billingEnabled = () => Boolean(env.stripeSecretKey && env.stripePriceId);
export const vercelEnabled = () => Boolean(env.vercelToken);
export const assistantEnabled = () => Boolean(env.anthropicApiKey);
