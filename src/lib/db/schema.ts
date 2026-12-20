import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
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
  stripeCustomerId: text("stripe_customer_id").unique(),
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

export const sites = pgTable(
  "sites",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    // Used for the Vercel project name and the built-in hosting URL
    slug: text("slug").notNull().unique(),
    templateId: text("template_id").notNull(),
    theme: jsonb("theme").$type<SiteTheme>().notNull(),
    // Theme as it was at the last publish (the draft theme can change in the editor)
    publishedTheme: jsonb("published_theme").$type<SiteTheme>(),
    status: siteStatus("status").notNull().default("draft"),

    // One subscription per site
    subscriptionStatus: subscriptionStatus("subscription_status").notNull().default("none"),
    stripeSubscriptionId: text("stripe_subscription_id").unique(),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),

    // One Vercel project per site
    vercelProjectId: text("vercel_project_id"),
    vercelDeploymentId: text("vercel_deployment_id"),
    liveUrl: text("live_url"),
    customDomain: text("custom_domain").unique(),
    lastPublishedAt: timestamp("last_published_at", { withTimezone: true }),
    lastDeployError: text("last_deploy_error"),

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
    draft: jsonb("draft").$type<PageData>().notNull(),
    published: jsonb("published").$type<PageData>(),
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
    read: boolean("read").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("form_submissions_site_idx").on(t.siteId, t.createdAt)],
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
export type Page = typeof pages.$inferSelect;
export type User = typeof users.$inferSelect;
