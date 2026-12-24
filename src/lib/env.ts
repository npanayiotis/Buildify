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
  emailFrom: process.env.EMAIL_FROM ?? "Syrvane <notifications@syrvane.com>",
  supportEmail: process.env.SUPPORT_EMAIL,
  /**
   * Local testing only: lets every site publish without a subscription or trial. Never on in Vercel production,
   * whatever the variable says: there nobody goes online without paying (or the free week).
   */
  allowFreePublish: process.env.ALLOW_FREE_PUBLISH === "1" && process.env.VERCEL_ENV !== "production",
  /** "Sign in with Google": an OAuth client (Web application) from Google Cloud. Both must be set for the button to show. */
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  /** Syrvane admins (comma separated emails): they get the /admin panel. */
  adminEmails: (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
};

/** Where support requests and sales leads go: the support mailbox plus every admin, each address once. */
export const teamInbox = () => [...new Set([env.supportEmail?.trim().toLowerCase(), ...env.adminEmails].filter((e): e is string => Boolean(e)))];

export const googleEnabled = () => Boolean(env.googleClientId && env.googleClientSecret);
export const billingEnabled = () => Boolean(env.stripeSecretKey);
export const vercelEnabled = () => Boolean(env.vercelToken);
