/** Central place for environment configuration. */
export const env = {
  // On Vercel the production address is known automatically, so NEXT_PUBLIC_APP_URL is only needed for a custom domain.
  appUrl: (
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  databaseUrl: process.env.DATABASE_URL,
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  stripeConnectWebhookSecret: process.env.STRIPE_CONNECT_WEBHOOK_SECRET,
  vercelToken: process.env.VERCEL_TOKEN,
  vercelTeamId: process.env.VERCEL_TEAM_ID,
  vercelProjectPrefix: process.env.VERCEL_PROJECT_PREFIX ?? "mn-",
  blobToken: process.env.BLOB_READ_WRITE_TOKEN,
  resendApiKey: process.env.RESEND_API_KEY,
  emailFrom: process.env.EMAIL_FROM ?? "Monderna <notifications@monderna.app>",
  supportEmail: process.env.SUPPORT_EMAIL,
  /** Monderna admins (comma separated emails): they get the /admin panel. */
  adminEmails: (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
};

export const billingEnabled = () =>
  Boolean(env.stripeSecretKey && (process.env.STRIPE_PRICE_BASIC || process.env.STRIPE_PRICE_ID || process.env.STRIPE_PRICE_PRO));
export const vercelEnabled = () => Boolean(env.vercelToken);
