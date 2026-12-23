import "server-only";
import { eq } from "drizzle-orm";
import { bookings, db, formSubmissions, orders } from "@/lib/db";

export type Customer = {
  key: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  /** Cents, after refunds, paid orders only. */
  spent: number;
  bookings: number;
  messages: number;
  first: Date;
  last: Date;
};

/** Everyone who ordered, booked or wrote to a site, merged by email (or phone when there is no email). Newest first. */
export async function siteCustomers(siteId: string): Promise<Customer[]> {
  const [o, b, m] = await Promise.all([
    db.select().from(orders).where(eq(orders.siteId, siteId)),
    db.select().from(bookings).where(eq(bookings.siteId, siteId)),
    db.select().from(formSubmissions).where(eq(formSubmissions.siteId, siteId)),
  ]);
  const map = new Map<string, Customer>();
  const touch = (name: string, email: string | null, phone: string | null, at: Date, f: (c: Customer) => void) => {
    const key = (email || phone || "").trim().toLowerCase();
    if (!key) return;
    const c = map.get(key) ?? { key, name, email: email ?? "", phone: phone ?? "", orders: 0, spent: 0, bookings: 0, messages: 0, first: at, last: at };
    if (!c.name) c.name = name;
    if (!c.phone && phone) c.phone = phone;
    if (!c.email && email) c.email = email;
    if (at > c.last) c.last = at;
    if (at < c.first) c.first = at;
    f(c);
    map.set(key, c);
  };
  for (const x of o)
    touch(x.customer.name, x.customer.email, x.customer.phone ?? null, x.createdAt, (c) => {
      c.orders++;
      if (!["pending_payment", "cancelled"].includes(x.status)) c.spent += x.total - x.refunded;
    });
  for (const x of b) touch(x.name, x.email, x.phone, x.createdAt, (c) => c.bookings++);
  for (const x of m) touch(x.name ?? "", x.email, x.phone, x.createdAt, (c) => c.messages++);
  return [...map.values()].sort((a, z) => +z.last - +a.last);
}
