import { relations } from "drizzle-orm";
import {
  boolean,
  customType,
  index,
  primaryKey,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { PageData, SiteTheme } from "@/lib/types";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name"),
  passwordHash: text("password_hash").notNull(),
  /** When the person proved the address is theirs (link in the welcome email, or Google). Null = not yet. */
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  /** The language the person uses the platform in (el, en, ru): emails from the platform are sent in it. */
  locale: text("locale").notNull().default("el"),
  stripeCustomerId: text("stripe_customer_id").unique(),
  // When and which version of the terms and privacy policy the user accepted at sign-up (proof of consent).
  termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true }),
  termsVersion: text("terms_version"),
  /** Where the person came from before signing up (see src/lib/attribution.ts). */
  signupChannel: text("signup_channel"),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  refCode: text("ref_code"),
  referrer: text("referrer"),
  landingPath: text("landing_path"),
  /** The owner turned off tips and monthly reports (account emails such as receipts still go out). */
  emailOptOut: boolean("email_opt_out").notNull().default(false),
  /** When this account used its one free 7-day trial (a site online before paying). */
  trialUsedAt: timestamp("trial_used_at", { withTimezone: true }),
  /** The owner closed the account: everything stopped and the account is in the archive (restorable for ACCOUNT_KEEP_DAYS). */
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  /** The archive period ended: sites deleted and personal data removed (see src/lib/account.ts). */
  purgedAt: timestamp("purged_at", { withTimezone: true }),
  createdAt: createdAt(),
});

/** Failed sign-ins, so passwords can't be guessed by trying again and again. Rows older than a day are cleaned up. */
export const authAttempts = pgTable(
  "auth_attempts",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull(), // "email:<address>" or "ip:<address>"
    createdAt: createdAt(),
  },
  (t) => [index("auth_attempts_key_idx").on(t.key, t.createdAt)],
);

/** One-time password reset links (only the sha256 of the token is stored). */
export const passwordResets = pgTable("password_resets", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const sessions = pgTable(
  "sessions",
  {
    // sha256 of the random token stored in the cookie
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const siteStatus = pgEnum("site_status", [
  "draft", // never published
  "deploying",
  "live",
  "failed",
  "suspended", // subscription ended
]);

export const subscriptionStatus = pgEnum("subscription_status", [
  "none",
  "active",
  "trialing",
  "past_due",
  "canceled",
]);

export const planEnum = pgEnum("plan", ["basic", "pro", "business"]);

export type BookingService = { id: string; name: string; duration: number; price?: string };
export type BookingSettings = {
  enabled: boolean;
  timezone: string; // IANA, e.g. Europe/Nicosia
  services: BookingService[];
  /** Opening ranges per weekday, 0 = Sunday ... 6 = Saturday, e.g. [["09:00","13:00"],["17:00","20:00"]] */
  hours: Record<string, [string, string][]>;
  interval: number; // minutes between start times
  capacity: number; // bookings allowed at the same time (staff, tables)
  maxPeople: number; // 1 = no "people" field
  leadMinutes: number; // earliest booking from now
  daysAhead: number;
  autoConfirm: boolean;
  /** Days with no bookings (holidays, time off), inclusive date ranges. */
  closures?: { from: string; to: string; label: string }[];
};

export type ShopSettings = {
  currency: string; // ISO, e.g. EUR
  shippingFee: number; // cents
  freeShippingOver: number; // cents, 0 = never
  delivery: boolean;
  pickup: boolean;
  cod: boolean; // pay on delivery / pickup
  card: boolean; // Stripe on the customer's own account
  stripeAccountId?: string;
  stripeReady?: boolean;
  /** Delivery options set by the owner, e.g. "Λευκωσία" €3, "Υπόλοιπη Κύπρος" €5. Empty = the single fee above. */
  shippingRates?: ShippingRate[];
  coupons?: Coupon[];
  /** Price reductions the owner runs: a percentage off everything, a category or chosen products, between two dates. */
  sales?: Sale[];
  /** Shown on receipts. Prices include VAT at vatRate (%) when vatRate > 0. */
  business?: { legalName?: string; vatNumber?: string; address?: string; vatRate?: number };
};

export type Sale = {
  id: string;
  name: string; // e.g. "Χριστουγεννιάτικες προσφορές"
  percent: number; // 1-90
  scope: "all" | "category" | "products";
  category?: string;
  productIds?: string[];
  starts?: string; // YYYY-MM-DD, empty = from now
  ends?: string; // YYYY-MM-DD (inclusive), empty = until turned off
  active: boolean;
  /** When the owner switched the sale on (YYYY-MM-DD); the reduction counts from here when no start date is set. */
  since?: string;
};

/** A change of a product's selling price: from day `d` (YYYY-MM-DD, Cyprus time) the buyer paid `p` cents. */
export type PricePoint = { d: string; p: number };

/** A buyer's withdrawal from an order through the site's withdrawal function (EU consumer law, Art. 11a CRD). */
export type OrderWithdrawal = { at: string; name: string; email: string; note?: string };

export type ShippingRate = { id: string; name: string; price: number; freeOver: number };
export type Coupon = {
  code: string; // upper case
  type: "percent" | "fixed";
  value: number; // percent (1-100) or cents
  minSubtotal: number; // cents, 0 = none
  expires: string; // YYYY-MM-DD or ""
  maxUses: number; // 0 = unlimited
  active: boolean;
};

/** A product option, e.g. { name: "Μέγεθος", values: ["S", "M", "L"] }. */
export type ProductOption = { name: string; values: string[] };
/** One combination of option values with its own stock (null = unlimited) and optional price. */
export type ProductVariant = { id: string; values: Record<string, string>; price: number | null; stock: number | null; sku: string };

/** Per-site settings edited from the dashboard (not the editor). */
export type SiteSettings = {
  gaId?: string; // Google Analytics 4 measurement id (Pro+)
  metaPixelId?: string; // Meta (Facebook) Pixel id (Pro+)
  notifyEmail?: string; // business email: notifications and customers' replies go here
  googleVerification?: string; // Google Search Console "HTML tag" code
  /** Link where customers write a Google review (from the Google Business Profile: "Ask for reviews"). */
  reviewUrl?: string;
  /** Email customers once for a review: the day after their appointment, or when their order is completed. */
  reviewAsk?: boolean;
  /** Free of charge: a site an admin made, or one an admin gave for free. Works like an active subscription. */
  complimentary?: boolean;
};

export const sites = pgTable(
  "sites",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** The name in a comparable form (see nameKey), so two sites can't have the same name. Empty for sites that had a duplicate before the rule. */
    nameKey: text("name_key").unique(),
    // Used for the Vercel project name and the built-in hosting URL
    slug: text("slug").notNull().unique(),
    templateId: text("template_id").notNull(),
    theme: jsonb("theme").$type<SiteTheme>().notNull(),
    // Theme as it was at the last publish (the draft theme can change in the editor)
    publishedTheme: jsonb("published_theme").$type<SiteTheme>(),
    status: siteStatus("status").notNull().default("draft"),
    plan: planEnum("plan").notNull().default("basic"),
    settings: jsonb("settings").$type<SiteSettings>().notNull().default({}),
    booking: jsonb("booking").$type<BookingSettings>(),
    shop: jsonb("shop").$type<ShopSettings>(),

    // One subscription per site
    subscriptionStatus: subscriptionStatus("subscription_status").notNull().default("none"),
    stripeSubscriptionId: text("stripe_subscription_id").unique(),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    // The owner cancelled: the site stays online until currentPeriodEnd, then it is switched off.
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    billingInterval: text("billing_interval").$type<"month" | "year">().notNull().default("month"),

    // One Vercel project per site
    vercelProjectId: text("vercel_project_id"),
    vercelDeploymentId: text("vercel_deployment_id"),
    liveUrl: text("live_url"),
    customDomain: text("custom_domain").unique(),
    /** When the domain was connected; if its DNS doesn't point here within a few days it is released (see domain-claim.ts). */
    domainAddedAt: timestamp("domain_added_at", { withTimezone: true }),
    /** First time the DNS was seen pointing here. */
    domainVerifiedAt: timestamp("domain_verified_at", { withTimezone: true }),
    lastPublishedAt: timestamp("last_published_at", { withTimezone: true }),
    lastDeployError: text("last_deploy_error"),

    /** Secret part of a share link to the unpublished site, so the owner can show it before paying. */
    previewToken: text("preview_token").unique(),
    /** Free trial: the site is online without a subscription until then; afterwards it goes offline, and is deleted later if nobody pays. */
    trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }),
    /** Which automatic emails this site already got: reminders after creating it, last monthly report. */
    emailLog: jsonb("email_log").$type<{ nudge1?: string; nudge3?: string; report?: string; trialReminder?: string; trialEnded?: string; trialDeleteWarn?: string; tips?: string; reviewAsked?: string[] }>().notNull().default({}),

    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("sites_user_idx").on(t.userId)],
);

export const pages = pgTable(
  "pages",
  {
    id: id(),
    siteId: text("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    path: text("path").notNull(), // "/", "/menu", "/contact"
    title: text("title").notNull(),
    position: integer("position").notNull().default(0),
    showInNav: boolean("show_in_nav").notNull().default(true),
    draft: jsonb("draft").$type<PageData>().notNull(),
    published: jsonb("published").$type<PageData>(),
    // Second language (bilingual sites)
    titleAlt: text("title_alt"),
    draftAlt: jsonb("draft_alt").$type<PageData>(),
    publishedAlt: jsonb("published_alt").$type<PageData>(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [uniqueIndex("pages_site_path_idx").on(t.siteId, t.path)],
);

export const formSubmissions = pgTable(
  "form_submissions",
  {
    id: id(),
    siteId: text("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    message: text("message").notNull(),
    /** "message" from a contact form, "booking" from a booking request form. */
    kind: text("kind").notNull().default("message"),
    // Answers to the extra fields of a form (e.g. date, time, number of people)
    data: jsonb("data").$type<Record<string, string>>(),
    read: boolean("read").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("form_submissions_site_idx").on(t.siteId, t.createdAt)],
);

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: id(),
    siteId: text("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    lang: text("lang").notNull().default("el"),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    coverImage: text("cover_image"),
    content: text("content").notNull().default(""), // sanitized HTML
    category: text("category").notNull().default(""),
    published: boolean("published").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [uniqueIndex("blog_posts_site_lang_slug_idx").on(t.siteId, t.lang, t.slug)],
);

export const bookingStatus = pgEnum("booking_status", ["pending", "confirmed", "cancelled"]);

export const bookings = pgTable(
  "bookings",
  {
    id: id(),
    siteId: text("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    serviceId: text("service_id").notNull(),
    serviceName: text("service_name").notNull(),
    date: text("date").notNull(), // YYYY-MM-DD in the site's timezone
    start: integer("start").notNull(), // minutes from midnight
    duration: integer("duration").notNull(),
    people: integer("people").notNull().default(1),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    notes: text("notes"),
    status: bookingStatus("status").notNull().default("pending"),
    /** "online" from the site, "manual" added by the owner (e.g. a phone booking). */
    source: text("source").notNull().default("online"),
    cancelToken: text("cancel_token").notNull(),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    reviewAskedAt: timestamp("review_asked_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("bookings_site_date_idx").on(t.siteId, t.date)],
);

export const products = pgTable(
  "products",
  {
    id: id(),
    siteId: text("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    price: integer("price").notNull(), // cents
    comparePrice: integer("compare_price"), // cents, shows as crossed-out
    images: jsonb("images").$type<string[]>().notNull().default([]),
    category: text("category").notNull().default(""),
    stock: integer("stock"), // null = unlimited (products without variants)
    options: jsonb("options").$type<ProductOption[]>().notNull().default([]),
    variants: jsonb("variants").$type<ProductVariant[]>().notNull().default([]),
    /** Selling-price history for the last ~60 days, so a sale can show the lowest price of the 30 days before it. */
    priceLog: jsonb("price_log").$type<PricePoint[]>().notNull().default([]),
    active: boolean("active").notNull().default(true),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("products_site_idx").on(t.siteId)],
);

export type OrderItem = { productId: string; name: string; price: number; qty: number; image?: string; variantId?: string; variant?: string };
export type OrderCustomer = { name: string; email: string; phone?: string; address?: string; city?: string; postcode?: string; notes?: string };

export const orderStatus = pgEnum("order_status", ["pending_payment", "new", "paid", "shipped", "completed", "cancelled", "refunded"]);

export const orders = pgTable(
  "orders",
  {
    id: id(),
    siteId: text("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    items: jsonb("items").$type<OrderItem[]>().notNull(),
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull().default(0),
    shippingMethod: text("shipping_method"),
    discount: integer("discount").notNull().default(0),
    couponCode: text("coupon_code"),
    vat: integer("vat").notNull().default(0), // VAT included in the total, cents
    total: integer("total").notNull(),
    refunded: integer("refunded").notNull().default(0),
    // Syrvane's share of a card payment (PLATFORM_FEE_PERCENT), taken by Stripe at payment time.
    platformFee: integer("platform_fee").notNull().default(0), // cents
    stripePaymentIntent: text("stripe_payment_intent"),
    receiptToken: text("receipt_token"),
    currency: text("currency").notNull().default("EUR"),
    customer: jsonb("customer").$type<OrderCustomer>().notNull(),
    fulfilment: text("fulfilment").notNull().default("delivery"), // delivery | pickup
    payment: text("payment").notNull(), // card | cod
    status: orderStatus("status").notNull().default("new"),
    stripeSessionId: text("stripe_session_id"),
    /** Set when the buyer used the withdrawal function on the site. */
    withdrawal: jsonb("withdrawal").$type<OrderWithdrawal>(),
    reviewAskedAt: timestamp("review_asked_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("orders_site_number_idx").on(t.siteId, t.number)],
);

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

/** Uploaded images, stored in the database when Vercel Blob isn't configured. */
export const media = pgTable(
  "media",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    data: bytea("data").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("media_user_idx").on(t.userId)],
);

export const usersRelations = relations(users, ({ many }) => ({ sites: many(sites) }));
export const sitesRelations = relations(sites, ({ one, many }) => ({
  user: one(users, { fields: [sites.userId], references: [users.id] }),
  pages: many(pages),
  submissions: many(formSubmissions),
}));
export const pagesRelations = relations(pages, ({ one }) => ({
  site: one(sites, { fields: [pages.siteId], references: [sites.id] }),
}));
export const formSubmissionsRelations = relations(formSubmissions, ({ one }) => ({
  site: one(sites, { fields: [formSubmissions.siteId], references: [sites.id] }),
}));

export type Site = typeof sites.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Page = typeof pages.$inferSelect;
export type User = typeof users.$inferSelect;

/** Platform-wide settings managed by the Syrvane admins, e.g. which templates are for sale. */
export const platformSettings = pgTable("platform_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ticketStatus = pgEnum("ticket_status", ["open", "answered", "closed"]);

export type TicketMessage = { from: "user" | "admin"; text: string; at: string };

/** Support requests from customers to the Syrvane team. */
export const supportTickets = pgTable(
  "support_tickets",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    siteId: text("site_id").references(() => sites.id, { onDelete: "set null" }),
    subject: text("subject").notNull(),
    messages: jsonb("messages").$type<TicketMessage[]>().notNull(),
    status: ticketStatus("status").notNull().default("open"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("support_tickets_user_idx").on(t.userId), index("support_tickets_status_idx").on(t.status, t.updatedAt)],
);

export type SupportTicket = typeof supportTickets.$inferSelect;

export const memberRole = pgEnum("member_role", ["manager", "staff"]);

/** People the owner invited to help run a site. Managers edit everything but billing; staff handle orders, bookings and messages. */
export const siteMembers = pgTable(
  "site_members",
  {
    id: id(),
    siteId: text("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
    role: memberRole("role").notNull().default("staff"),
    inviteToken: text("invite_token"),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("site_members_site_email_idx").on(t.siteId, t.email), index("site_members_user_idx").on(t.userId)],
);

export type SiteMember = typeof siteMembers.$inferSelect;


export const leadStatus = pgEnum("lead_status", ["new", "contacted", "won", "lost"]);

/** Requests for a site built by a Syrvane representative ("Με εκπρόσωπο"), and other sales enquiries. */
export const leads = pgTable(
  "leads",
  {
    id: id(),
    kind: text("kind").notNull().default("setup"), // setup | contact | multisite
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    business: text("business"),
    templateId: text("template_id"),
    plan: text("plan"),
    message: text("message"),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    status: leadStatus("status").notNull().default("new"),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("leads_status_idx").on(t.status, t.createdAt)],
);

export type Lead = typeof leads.$inferSelect;

/** Subscription payments (Stripe invoices) for sites, recorded by the Stripe webhook. Shown in the admin panel. */
export const payments = pgTable(
  "payments",
  {
    id: id(),
    stripeInvoiceId: text("stripe_invoice_id").notNull().unique(),
    siteId: text("site_id").references(() => sites.id, { onDelete: "set null" }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    email: text("email"),
    amount: integer("amount").notNull(), // cents, VAT included
    currency: text("currency").notNull().default("EUR"),
    /** paid | failed */
    status: text("status").notNull(),
    plan: text("plan"),
    interval: text("interval"),
    invoiceUrl: text("invoice_url"),
    createdAt: createdAt(),
  },
  (t) => [index("payments_created_idx").on(t.createdAt)],
);
export type Payment = typeof payments.$inferSelect;

/** In-app notifications for site owners and their team: a new booking, order or message. */
export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    siteId: text("site_id").references(() => sites.id, { onDelete: "cascade" }),
    /** booking | order | message */
    kind: text("kind").notNull(),
    /** What to show, e.g. { name, detail, number, amount }. Rendered in the reader's language. */
    data: jsonb("data").$type<Record<string, string | number>>().notNull(),
    href: text("href").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("notifications_user_created_idx").on(t.userId, t.createdAt)],
);
export type Notification = typeof notifications.$inferSelect;

/** Money spent on advertising per month and channel, entered by an admin, to work out the cost of each customer. */
export const adSpend = pgTable(
  "ad_spend",
  {
    id: id(),
    month: text("month").notNull(), // YYYY-MM
    channel: text("channel").notNull(),
    amount: integer("amount").notNull(), // cents
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("ad_spend_month_idx").on(t.month)],
);

/**
 * Page views per site per day, for the owner's monthly report. No cookies, no IP addresses, no personal data:
 * the published site sends one anonymous "a page was opened" ping and we only add one to the day's counter.
 */
export const siteVisits = pgTable(
  "site_visits",
  {
    siteId: text("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    day: text("day").notNull(), // YYYY-MM-DD (UTC)
    views: integer("views").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.siteId, t.day] })],
);

/**
 * Partner programme: accountants, print shops, freelancers who recommend Syrvane. Each has a code for links
 * (?ref=code); customers who sign up through it earn the partner a share of every subscription payment.
 */
export const partners = pgTable("partners", {
  id: id(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  code: text("code").notNull().unique(),
  /** Share of each subscription payment, in percent. */
  rate: integer("rate").notNull().default(20),
  status: text("status").$type<"active" | "paused">().notNull().default("active"),
  payoutName: text("payout_name"),
  payoutIban: text("payout_iban"),
  /** How customers see the partner on pages opened from their link ("Recommended by …"), e.g. "Λογιστικό Γραφείο Κ.". */
  displayName: text("display_name"),
  /** The partner's own Stripe account (Connect), for automatic payouts. Their bank details live at Stripe, not here. */
  stripeAccountId: text("stripe_account_id").unique(),
  /** Stripe has verified the account and it can receive transfers. */
  stripeReady: boolean("stripe_ready").notNull().default(false),
  acceptedTermsAt: timestamp("accepted_terms_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: createdAt(),
});

/** One share of one paid subscription invoice. Payable after a holding period (refunds, chargebacks), then paid out. */
export const partnerCommissions = pgTable(
  "partner_commissions",
  {
    id: id(),
    partnerId: text("partner_id")
      .notNull()
      .references(() => partners.id, { onDelete: "cascade" }),
    stripeInvoiceId: text("stripe_invoice_id").notNull().unique(),
    referredUserId: text("referred_user_id"),
    siteId: text("site_id"),
    /** Invoice amount without VAT, in cents. */
    base: integer("base").notNull(),
    amount: integer("amount").notNull(),
    currency: text("currency").notNull().default("EUR"),
    status: text("status").$type<"pending" | "paid" | "void">().notNull().default("pending"),
    availableAt: timestamp("available_at", { withTimezone: true }).notNull(),
    payoutId: text("payout_id"),
    createdAt: createdAt(),
  },
  (t) => [index("partner_commissions_partner_idx").on(t.partnerId)],
);

/** A transfer to a partner, covering the commissions it marks as paid. */
export const partnerPayouts = pgTable("partner_payouts", {
  id: id(),
  partnerId: text("partner_id")
    .notNull()
    .references(() => partners.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  reference: text("reference"),
  /** Set when the payout went out automatically through Stripe instead of a bank transfer by hand. */
  stripeTransferId: text("stripe_transfer_id").unique(),
  createdAt: createdAt(),
});
